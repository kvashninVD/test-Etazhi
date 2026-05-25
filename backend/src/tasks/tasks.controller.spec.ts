import { Test, TestingModule } from '@nestjs/testing';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { TaskPriority, TaskStatus } from './task.entity';

describe('TasksController', () => {
  let controller: TasksController;
  let service: Partial<Record<keyof TasksService, jest.Mock>>;

  const mockTaskResponse = {
    id: 1,
    title: 'Тестовая задача',
    description: 'Описание',
    dueDate: '2025-12-31',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    priority: TaskPriority.MEDIUM,
    status: TaskStatus.TODO,
    creatorId: 1,
    assigneeId: 2,
    creator: { id: 1, firstName: 'Иван', lastName: 'Петров', patronymic: 'Сергеевич' },
    assignee: { id: 2, firstName: 'Алексей', lastName: 'Смирнов', patronymic: 'Иванович' },
  };

  beforeEach(async () => {
    service = {
      create: jest.fn().mockResolvedValue(mockTaskResponse),
      findAllAccessibleTasks: jest.fn().mockResolvedValue([mockTaskResponse]),
      findUserTasks: jest.fn().mockResolvedValue([mockTaskResponse]),
      findById: jest.fn().mockResolvedValue(mockTaskResponse),
      update: jest.fn().mockResolvedValue(mockTaskResponse),
      delete: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [{ provide: TasksService, useValue: service }],
    }).compile();

    controller = module.get<TasksController>(TasksController);
  });

  it('should create a task', async () => {
    const req = { user: { id: 1 } };
    const dto = {
      title: 'Тестовая задача',
      dueDate: '2025-12-31',
      assigneeId: 2,
    };

    const result = await controller.create(req, dto);
    expect(result.title).toBe('Тестовая задача');
    expect(service.create).toHaveBeenCalledWith(1, dto);
  });

  it('should return all accessible tasks', async () => {
    const req = { user: { id: 1 } };
    const result = await controller.findAll(req);
    expect(result.length).toBe(1);
    expect(service.findAllAccessibleTasks).toHaveBeenCalledWith(1);
  });

  it('should return user tasks', async () => {
    const req = { user: { id: 1 } };
    const result = await controller.findMy(req);
    expect(result.length).toBe(1);
  });

  it('should update a task', async () => {
    const req = { user: { id: 1 } };
    const result = await controller.update(req, 1, { title: 'Обновлено' });
    expect(service.update).toHaveBeenCalledWith(1, 1, { title: 'Обновлено' });
  });

  it('should delete a task', async () => {
    const req = { user: { id: 1 } };
    const result = await controller.delete(req, 1);
    expect(result.message).toBe('Задача удалена');
  });
});
