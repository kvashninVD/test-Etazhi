"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const common_1 = require("@nestjs/common");
const users_service_1 = require("./users.service");
const users_repository_1 = require("./users.repository");
describe('UsersService', () => {
    let service;
    let repo;
    const mockUser = {
        id: 1,
        firstName: 'Иван',
        lastName: 'Петров',
        patronymic: 'Сергеевич',
        login: 'manager',
        password: 'hashed',
        managerId: null,
        subordinates: [],
    };
    beforeEach(async () => {
        repo = {
            findById: jest.fn(),
            findByLogin: jest.fn(),
            findAll: jest.fn(),
            findSubordinates: jest.fn(),
            findAllSubordinatesRecursive: jest.fn(),
            create: jest.fn(),
        };
        const module = await testing_1.Test.createTestingModule({
            providers: [
                users_service_1.UsersService,
                { provide: users_repository_1.UsersRepository, useValue: repo },
            ],
        }).compile();
        service = module.get(users_service_1.UsersService);
    });
    describe('create', () => {
        it('should create a new user with hashed password', async () => {
            repo.findByLogin.mockResolvedValue(null);
            repo.create.mockImplementation(async (data) => ({
                id: 1,
                ...data,
            }));
            const result = await service.create({
                firstName: 'Тест',
                lastName: 'Тестов',
                login: 'test',
                password: 'password123',
            });
            expect(result.login).toBe('test');
            expect(repo.create).toHaveBeenCalled();
            const createCall = repo.create.mock.calls[0][0];
            expect(createCall.password).not.toBe('password123');
            expect(createCall.password.length).toBeGreaterThan(20);
        });
        it('should throw on duplicate login', async () => {
            repo.findByLogin.mockResolvedValue(mockUser);
            await expect(service.create({
                firstName: 'Тест',
                lastName: 'Тестов',
                login: 'manager',
                password: 'password123',
            })).rejects.toThrow(common_1.ConflictException);
        });
    });
    describe('findById', () => {
        it('should return user by id', async () => {
            repo.findById.mockResolvedValue(mockUser);
            const result = await service.findById(1);
            expect(result).toEqual(mockUser);
        });
        it('should throw if not found', async () => {
            repo.findById.mockResolvedValue(null);
            await expect(service.findById(999)).rejects.toThrow(common_1.NotFoundException);
        });
    });
    describe('isSubordinate', () => {
        it('should return true if user is a subordinate', async () => {
            repo.findAllSubordinatesRecursive.mockResolvedValue([
                { id: 2, login: 'sub1' },
                { id: 3, login: 'sub2' },
            ]);
            const result = await service.isSubordinate(1, 2);
            expect(result).toBe(true);
        });
        it('should return false if user is not a subordinate', async () => {
            repo.findAllSubordinatesRecursive.mockResolvedValue([
                { id: 3, login: 'sub2' },
            ]);
            const result = await service.isSubordinate(1, 2);
            expect(result).toBe(false);
        });
    });
});
//# sourceMappingURL=users.service.spec.js.map