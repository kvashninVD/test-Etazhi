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
exports.UsersRepository = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("./user.entity");
let UsersRepository = class UsersRepository {
    constructor(repo) {
        this.repo = repo;
    }
    async findById(id) {
        return this.repo.findOne({
            where: { id },
            relations: ['manager', 'subordinates'],
        });
    }
    async findByLogin(login) {
        return this.repo.findOne({ where: { login } });
    }
    async findAll() {
        return this.repo.find({
            relations: ['manager'],
            select: ['id', 'firstName', 'lastName', 'patronymic', 'login', 'managerId'],
        });
    }
    async findSubordinates(managerId) {
        return this.repo.find({ where: { managerId } });
    }
    async findAllSubordinatesRecursive(managerId) {
        const directSubs = await this.findSubordinates(managerId);
        let allSubs = [...directSubs];
        for (const sub of directSubs) {
            const nested = await this.findAllSubordinatesRecursive(sub.id);
            allSubs = allSubs.concat(nested);
        }
        return allSubs;
    }
    async create(userData) {
        const user = this.repo.create(userData);
        return this.repo.save(user);
    }
    async update(id, userData) {
        await this.repo.update(id, userData);
        return this.findById(id);
    }
};
exports.UsersRepository = UsersRepository;
exports.UsersRepository = UsersRepository = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], UsersRepository);
//# sourceMappingURL=users.repository.js.map