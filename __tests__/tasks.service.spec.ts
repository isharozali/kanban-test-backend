import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TaskStatus } from '../src/tasks/task.entity';
import { TasksService } from '../src/tasks/tasks.service';
import { UserRole } from '../src/users/user.entity';

const mockTask = {
  id: 't1',
  title: 'Sample',
  description: '',
  status: TaskStatus.TODO,
  assignee: { id: 'u2' }
};

describe('TasksService', () => {
  const repo = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn()
  } as unknown as Repository<any>;

  const usersService = {
    findById: jest.fn()
  };

  const eventService = { recordAndEmit: jest.fn() };

  const service = new TasksService(repo, usersService as any, eventService as any);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('creates a task and emits event', async () => {
    usersService.findById.mockResolvedValueOnce({ id: 'creator' }).mockResolvedValueOnce({ id: 'assignee' });
    repo.create = jest.fn().mockReturnValue({ title: 'A', assignee: { id: 'assignee' } });
    repo.save = jest.fn().mockResolvedValue({ id: 't1', title: 'A', assignee: { id: 'assignee' } });

    const result = await service.create({ title: 'A', assigneeId: 'assignee' }, 'creator');
    expect(result.id).toBe('t1');
    expect(eventService.recordAndEmit).toHaveBeenCalledWith('task_created', 't1', 'creator', {
      assigneeId: 'assignee',
      title: 'A'
    });
  });

  it('prevents non-assignee non-admin from updating', async () => {
    repo.findOne = jest.fn().mockResolvedValue({ ...mockTask, assignee: { id: 'u2' } });
    await expect(
      service.update('t1', { status: TaskStatus.DONE }, { id: 'u3', role: UserRole.USER })
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('allows assignee to update status only', async () => {
    repo.findOne = jest.fn().mockResolvedValue({ ...mockTask, assignee: { id: 'u2' } });
    repo.save = jest.fn().mockResolvedValue({ ...mockTask, status: TaskStatus.DONE });
    await service.update('t1', { status: TaskStatus.DONE }, { id: 'u2', role: UserRole.USER });
    expect(eventService.recordAndEmit).toHaveBeenCalled();
  });

  it('allows admin to reassign and update', async () => {
    repo.findOne = jest.fn().mockResolvedValue({ ...mockTask });
    usersService.findById.mockResolvedValue({ id: 'newAssignee' });
    repo.save = jest.fn().mockResolvedValue({ ...mockTask, assignee: { id: 'newAssignee' } });
    await service.update('t1', { assigneeId: 'newAssignee', title: 'B' }, { id: 'admin', role: UserRole.ADMIN });
    expect(eventService.recordAndEmit).toHaveBeenCalledWith('task_updated', 't1', 'admin', {
      assigneeId: 'newAssignee',
      status: TaskStatus.TODO,
      title: 'Sample',
      actorName: 'Someone'
    });
  });

  it('throws when task missing', async () => {
    repo.findOne = jest.fn().mockResolvedValue(null);
    await expect(service.findOne('missing')).rejects.toBeInstanceOf(NotFoundException);
  });
});


