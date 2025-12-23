import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventService } from '../events/event.service';
import { UsersService } from '../users/users.service';
import { TaskStatus } from './task.entity';
import { Task } from './task.entity';
import { User, UserRole } from '../users/user.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private readonly tasksRepo: Repository<Task>,
    private readonly usersService: UsersService,
    private readonly eventService: EventService
  ) {}

  async create(dto: CreateTaskDto, creatorId: string) {
    const creator = await this.usersService.findById(creatorId);
    if (!creator) {
      throw new NotFoundException('Creator not found');
    }

    let assignee = null;
    if (dto.assigneeId) {
      assignee = await this.usersService.findById(dto.assigneeId);
    }

    const task = this.tasksRepo.create({
      title: dto.title,
      description: dto.description || '',
      status: dto.status || TaskStatus.TODO,
      createdBy: creator,
      assignee: assignee || undefined
    });
    const saved = await this.tasksRepo.save(task);
    await this.eventService.recordAndEmit('task_created', saved.id, creator.id, {
      assigneeId: assignee?.id,
      title: saved.title
    });
    return saved;
  }

  async findAll() {
    return this.tasksRepo.find({ order: { updatedAt: 'DESC' } });
  }

  async findOne(id: string) {
    const task = await this.tasksRepo.findOne({ where: { id } });
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    return task;
  }

  async update(id: string, dto: UpdateTaskDto, actor: Pick<User, 'id' | 'role'>) {
    const task = await this.findOne(id);

    const isAdmin = actor.role === UserRole.ADMIN;
    const isAssignee = task.assignee?.id === actor.id;
    const actorUser = await this.usersService.findById(actor.id);

    if (!isAdmin) {
      // Non-admins can only move status on their own tasks.
      if (!isAssignee) {
        throw new ForbiddenException('Only assigned user can update this task');
      }
      const allowedStatus = dto.status;
      if (!allowedStatus) {
        throw new ForbiddenException('Only status updates are permitted');
      }
      task.status = allowedStatus;
    } else {
      // Admins can update all fields and reassign.
      if (dto.assigneeId) {
        const assignee = await this.usersService.findById(dto.assigneeId);
        task.assignee = assignee || undefined;
      } else if (dto.assigneeId === null) {
        task.assignee = undefined;
      }
      if (dto.title) task.title = dto.title;
      if (dto.description !== undefined) task.description = dto.description;
      if (dto.status) task.status = dto.status;
    }

    const saved = await this.tasksRepo.save(task);
    await this.eventService.recordAndEmit('task_updated', saved.id, actor.id, {
      assigneeId: saved.assignee?.id,
      status: saved.status,
      title: saved.title,
      actorName: actorUser?.name || actorUser?.email || 'Someone'
    });
    return saved;
  }

  async remove(id: string, actorId: string) {
    const task = await this.findOne(id);
    await this.tasksRepo.remove(task);
    await this.eventService.recordAndEmit('task_deleted', id, actorId, {});
    return { deleted: true };
  }
}

