"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TasksService = void 0;
const common_1 = require("@nestjs/common");
const tasks_repository_1 = require("./tasks.repository");
const users_service_1 = require("../users/users.service");
const tasks_dto_1 = require("./tasks.dto");
let TasksService = class TasksService {
    constructor(tasksRepository, usersService) {
        this.tasksRepository = tasksRepository;
        this.usersService = usersService;
    }
    async create(creatorId, dto) {
        if (dto.assigneeId !== creatorId) {
            const isSub = await this.usersService.isSubordinate(creatorId, dto.assigneeId);
            if (!isSub) {
                throw new common_1.ForbiddenException('Можно назначить задачу только себе или своему подчинённому');
            }
        }
        const task = await this.tasksRepository.create({
            title: dto.title,
            description: dto.description || '',
            dueDate: new Date(dto.dueDate),
            priority: dto.priority,
            status: dto.status,
            creatorId,
            assigneeId: dto.assigneeId,
        });
        return tasks_dto_1.TaskResponseDto.fromEntity(task);
    }
    async update(userId, taskId, dto) {
        const task = await this.tasksRepository.findById(taskId);
        if (!task) {
            throw new common_1.NotFoundException('Задача не найдена');
        }
        const currentUser = await this.usersService.findById(userId);
        const isCreatedByManager = currentUser.managerId === task.creatorId;
        if (isCreatedByManager && task.creatorId !== userId) {
            const onlyStatusChanged = dto.status !== undefined &&
                !dto.title &&
                !dto.description &&
                !dto.dueDate &&
                !dto.priority &&
                dto.assigneeId === undefined;
            if (!onlyStatusChanged) {
                throw new common_1.ForbiddenException('Вы можете изменить только статус задачи, созданной руководителем');
            }
        }
        if (task.creatorId !== userId && task.assigneeId !== userId) {
            const isSubOfCreator = await this.usersService.isSubordinate(userId, task.creatorId);
            const isSubOfAssignee = await this.usersService.isSubordinate(userId, task.assigneeId);
            if (!isSubOfCreator && !isSubOfAssignee) {
                throw new common_1.ForbiddenException('У вас нет прав на редактирование этой задачи');
            }
        }
        if (dto.assigneeId !== undefined && dto.assigneeId !== userId) {
            const isSub = await this.usersService.isSubordinate(userId, dto.assigneeId);
            if (!isSub) {
                throw new common_1.ForbiddenException('Можно назначить ответственным только подчинённого');
            }
        }
        const updateData = {};
        if (dto.title !== undefined)
            updateData.title = dto.title;
        if (dto.description !== undefined)
            updateData.description = dto.description;
        if (dto.dueDate !== undefined)
            updateData.dueDate = new Date(dto.dueDate);
        if (dto.priority !== undefined)
            updateData.priority = dto.priority;
        if (dto.status !== undefined)
            updateData.status = dto.status;
        if (dto.assigneeId !== undefined)
            updateData.assigneeId = dto.assigneeId;
        const updated = await this.tasksRepository.update(taskId, updateData);
        return tasks_dto_1.TaskResponseDto.fromEntity(updated);
    }
    async findById(taskId) {
        const task = await this.tasksRepository.findById(taskId);
        if (!task) {
            throw new common_1.NotFoundException('Задача не найдена');
        }
        return tasks_dto_1.TaskResponseDto.fromEntity(task);
    }
    async findUserTasks(userId) {
        const tasks = await this.tasksRepository.findByUser(userId);
        return tasks.map(tasks_dto_1.TaskResponseDto.fromEntity);
    }
    async findAllAccessibleTasks(userId) {
        const subordinates = await this.usersService.getAllSubordinatesRecursive(userId);
        const allUserIds = [userId, ...subordinates.map((s) => s.id)];
        const tasks = await this.tasksRepository.findAll(allUserIds);
        return tasks.map(tasks_dto_1.TaskResponseDto.fromEntity);
    }
    async delete(userId, taskId) {
        const task = await this.tasksRepository.findById(taskId);
        if (!task) {
            throw new common_1.NotFoundException('Задача не найдена');
        }
        if (task.creatorId !== userId) {
            throw new common_1.ForbiddenException('Только создатель может удалить задачу');
        }
        await this.tasksRepository.delete(taskId);
    }
};
exports.TasksService = TasksService;
exports.TasksService = TasksService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [tasks_repository_1.TasksRepository,
        users_service_1.UsersService])
], TasksService);
//# sourceMappingURL=tasks.service.js.map