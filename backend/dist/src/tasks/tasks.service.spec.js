"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const common_1 = require("@nestjs/common");
const tasks_service_1 = require("./tasks.service");
const tasks_repository_1 = require("./tasks.repository");
const users_service_1 = require("../users/users.service");
const task_entity_1 = require("./task.entity");
describe('TasksService', () => {
    let service;
    let tasksRepo;
    let usersService;
    const mockCreator = {
        id: 1,
        firstName: 'Иван',
        lastName: 'Петров',
        patronymic: 'Сергеевич',
        login: 'manager',
        managerId: null,
    };
    const mockAssignee = {
        id: 2,
        firstName: 'Алексей',
        lastName: 'Смирнов',
        patronymic: 'Иванович',
        login: 'alex',
        managerId: 1,
    };
    const mockTask = {
        id: 1,
        title: 'Тестовая задача',
        description: 'Описание',
        dueDate: new Date('2025-12-31'),
        createdAt: new Date(),
        updatedAt: new Date(),
        priority: task_entity_1.TaskPriority.MEDIUM,
        status: task_entity_1.TaskStatus.TODO,
        creatorId: 1,
        assigneeId: 2,
        creator: mockCreator,
        assignee: mockAssignee,
    };
    beforeEach(async () => {
        tasksRepo = {
            findById: jest.fn(),
            findByUser: jest.fn(),
            findByAssignees: jest.fn(),
            findAll: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
        };
        usersService = {
            findById: jest.fn(),
            isSubordinate: jest.fn(),
            getAllSubordinatesRecursive: jest.fn(),
        };
        const module = await testing_1.Test.createTestingModule({
            providers: [
                tasks_service_1.TasksService,
                { provide: tasks_repository_1.TasksRepository, useValue: tasksRepo },
                { provide: users_service_1.UsersService, useValue: usersService },
            ],
        }).compile();
        service = module.get(tasks_service_1.TasksService);
    });
    describe('create', () => {
        it('should create a task assigned to self', async () => {
            tasksRepo.create.mockResolvedValue(mockTask);
            const result = await service.create(1, {
                title: 'Тестовая задача',
                description: 'Описание',
                dueDate: '2025-12-31',
                assigneeId: 1,
            });
            expect(result.title).toBe('Тестовая задача');
            expect(tasksRepo.create).toHaveBeenCalled();
        });
        it('should create a task assigned to subordinate', async () => {
            usersService.isSubordinate.mockResolvedValue(true);
            tasksRepo.create.mockResolvedValue(mockTask);
            const result = await service.create(1, {
                title: 'Задача для подчинённого',
                dueDate: '2025-12-31',
                assigneeId: 2,
            });
            expect(result).toBeDefined();
        });
        it('should throw when assigning to non-subordinate', async () => {
            usersService.isSubordinate.mockResolvedValue(false);
            await expect(service.create(1, {
                title: 'Задача',
                dueDate: '2025-12-31',
                assigneeId: 99,
            })).rejects.toThrow(common_1.ForbiddenException);
        });
    });
    describe('update', () => {
        it('should update a task as creator', async () => {
            tasksRepo.findById.mockResolvedValue(mockTask);
            usersService.findById.mockResolvedValue(mockCreator);
            tasksRepo.update.mockResolvedValue({ ...mockTask, title: 'Обновлено' });
            const result = await service.update(1, 1, { title: 'Обновлено' });
            expect(result.title).toBe('Обновлено');
        });
        it('should allow subordinate to change only status of manager task', async () => {
            tasksRepo.findById.mockResolvedValue(mockTask);
            usersService.findById.mockResolvedValue(mockAssignee);
            tasksRepo.update.mockResolvedValue({
                ...mockTask,
                status: task_entity_1.TaskStatus.IN_PROGRESS,
            });
            const result = await service.update(2, 1, {
                status: task_entity_1.TaskStatus.IN_PROGRESS,
            });
            expect(result.status).toBe(task_entity_1.TaskStatus.IN_PROGRESS);
        });
        it('should throw when subordinate tries to change title of manager task', async () => {
            tasksRepo.findById.mockResolvedValue(mockTask);
            usersService.findById.mockResolvedValue(mockAssignee);
            await expect(service.update(2, 1, { title: 'Новый заголовок' })).rejects.toThrow(common_1.ForbiddenException);
        });
        it('should throw when task not found', async () => {
            tasksRepo.findById.mockResolvedValue(null);
            await expect(service.update(1, 999, { title: 'Тест' })).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('delete', () => {
        it('should delete task as creator', async () => {
            tasksRepo.findById.mockResolvedValue(mockTask);
            tasksRepo.delete.mockResolvedValue(undefined);
            await service.delete(1, 1);
            expect(tasksRepo.delete).toHaveBeenCalledWith(1);
        });
        it('should throw when non-creator tries to delete', async () => {
            tasksRepo.findById.mockResolvedValue(mockTask);
            await expect(service.delete(2, 1)).rejects.toThrow(common_1.ForbiddenException);
        });
    });
    describe('findAllAccessibleTasks', () => {
        it('should return tasks for user and subordinates', async () => {
            usersService.getAllSubordinatesRecursive.mockResolvedValue([
                { id: 2 },
                { id: 3 },
            ]);
            tasksRepo.findAll.mockResolvedValue([mockTask]);
            const result = await service.findAllAccessibleTasks(1);
            expect(tasksRepo.findAll).toHaveBeenCalledWith([1, 2, 3]);
            expect(result.length).toBe(1);
        });
    });
});
//# sourceMappingURL=tasks.service.spec.js.map