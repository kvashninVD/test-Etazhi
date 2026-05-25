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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const bcrypt = require("bcryptjs");
const users_repository_1 = require("./users.repository");
const users_dto_1 = require("./users.dto");
let UsersService = class UsersService {
    constructor(usersRepository) {
        this.usersRepository = usersRepository;
    }
    async create(dto) {
        const existing = await this.usersRepository.findByLogin(dto.login);
        if (existing) {
            throw new common_1.ConflictException('Пользователь с таким логином уже существует');
        }
        const hashedPassword = await bcrypt.hash(dto.password, 10);
        const user = await this.usersRepository.create({
            ...dto,
            password: hashedPassword,
        });
        return users_dto_1.UserResponseDto.fromEntity(user);
    }
    async findById(id) {
        const user = await this.usersRepository.findById(id);
        if (!user) {
            throw new common_1.NotFoundException('Пользователь не найден');
        }
        return user;
    }
    async findByLogin(login) {
        return this.usersRepository.findByLogin(login);
    }
    async findAll() {
        const users = await this.usersRepository.findAll();
        return users.map(users_dto_1.UserResponseDto.fromEntity);
    }
    async getSubordinates(managerId) {
        const subs = await this.usersRepository.findSubordinates(managerId);
        return subs.map(users_dto_1.UserResponseDto.fromEntity);
    }
    async getAllSubordinatesRecursive(managerId) {
        return this.usersRepository.findAllSubordinatesRecursive(managerId);
    }
    async isSubordinate(managerId, userId) {
        const allSubs = await this.usersRepository.findAllSubordinatesRecursive(managerId);
        return allSubs.some((sub) => sub.id === userId);
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [users_repository_1.UsersRepository])
], UsersService);
//# sourceMappingURL=users.service.js.map