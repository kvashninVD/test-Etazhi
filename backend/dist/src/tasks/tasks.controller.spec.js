"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const tasks_controller_1 = require("./tasks.controller");
const tasks_service_1 = require("./tasks.service");
const task_entity_1 = require("./task.entity");
describe('TasksController', () => {
    let controller;
    let service;
    const mockTaskResponse = {
        id: 1,
        title: 'Тестовая задача',
        description: 'Описание',
        dueDate: '2025-12-31',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        priority: task_entity_1.TaskPriority.MEDIUM,
        status: task_entity_1.TaskStatus.TODO,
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
        const module = await testing_1.Test.createTestingModule({
            controllers: [tasks_controller_1.TasksController],
            providers: [{ provide: tasks_service_1.TasksService, useValue: service }],
        }).compile();
        controller = module.get(tasks_controller_1.TasksController);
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
//# sourceMappingURL=tasks.controller.spec.js.map