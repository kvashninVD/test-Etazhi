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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TasksRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const task_entity_1 = require("./task.entity");
let TasksRepository = class TasksRepository {
    constructor(repo) {
        this.repo = repo;
    }
    async findById(id) {
        return this.repo.findOne({
            where: { id },
            relations: ['creator', 'assignee'],
        });
    }
    async findByUser(userId) {
        return this.repo.find({
            where: [{ assigneeId: userId }, { creatorId: userId }],
            relations: ['creator', 'assignee'],
            order: { updatedAt: 'DESC' },
        });
    }
    async findByAssignees(assigneeIds) {
        if (assigneeIds.length === 0)
            return [];
        return this.repo.find({
            where: { assigneeId: (0, typeorm_2.In)(assigneeIds) },
            relations: ['creator', 'assignee'],
            order: { updatedAt: 'DESC' },
        });
    }
    async findAll(userIds) {
        if (userIds.length === 0)
            return [];
        return this.repo.find({
            where: [
                { assigneeId: (0, typeorm_2.In)(userIds) },
                { creatorId: (0, typeorm_2.In)(userIds) },
            ],
            relations: ['creator', 'assignee'],
            order: { updatedAt: 'DESC' },
        });
    }
    async create(taskData) {
        const task = this.repo.create(taskData);
        const saved = await this.repo.save(task);
        return this.findById(saved.id);
    }
    async update(id, taskData) {
        await this.repo.update(id, taskData);
        return this.findById(id);
    }
    async delete(id) {
        await this.repo.delete(id);
    }
};
exports.TasksRepository = TasksRepository;
exports.TasksRepository = TasksRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(task_entity_1.Task)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], TasksRepository);
//# sourceMappingURL=tasks.repository.js.map