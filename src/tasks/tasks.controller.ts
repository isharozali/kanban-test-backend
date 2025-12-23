import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { User, UserRole } from '../users/user.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';

@Controller('tasks')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  async findAll() {
    const tasks = await this.tasksService.findAll();
    return { tasks };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const task = await this.tasksService.findOne(id);
    return { task };
  }

  @Post()
  @Roles(UserRole.ADMIN)
  async create(@Req() req: { user: User }, @Body() dto: CreateTaskDto) {
    const task = await this.tasksService.create(dto, req.user.id);
    return { task };
  }

  @Patch(':id')
  async update(@Req() req: { user: User }, @Param('id') id: string, @Body() dto: UpdateTaskDto) {
    const task = await this.tasksService.update(id, dto, { id: req.user.id, role: req.user.role });
    return { task };
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  async remove(@Req() req: { user: User }, @Param('id') id: string) {
    const result = await this.tasksService.remove(id, req.user.id);
    return result;
  }
}

