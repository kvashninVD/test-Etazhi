"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = require("bcryptjs");
const auth_service_1 = require("./auth.service");
const users_service_1 = require("../users/users.service");
describe('AuthService', () => {
    let authService;
    let usersService;
    let jwtService;
    const mockUser = {
        id: 1,
        firstName: 'Иван',
        lastName: 'Петров',
        patronymic: 'Сергеевич',
        login: 'manager',
        password: '',
        managerId: null,
    };
    beforeEach(async () => {
        mockUser.password = await bcrypt.hash('password123', 10);
        usersService = {
            findByLogin: jest.fn(),
            findById: jest.fn(),
        };
        jwtService = {
            sign: jest.fn().mockReturnValue('mock-jwt-token'),
        };
        const module = await testing_1.Test.createTestingModule({
            providers: [
                auth_service_1.AuthService,
                { provide: users_service_1.UsersService, useValue: usersService },
                { provide: jwt_1.JwtService, useValue: jwtService },
            ],
        }).compile();
        authService = module.get(auth_service_1.AuthService);
    });
    describe('login', () => {
        it('should return token on valid credentials', async () => {
            usersService.findByLogin.mockResolvedValue(mockUser);
            const result = await authService.login({
                login: 'manager',
                password: 'password123',
            });
            expect(result.accessToken).toBe('mock-jwt-token');
            expect(result.user.login).toBe('manager');
            expect(jwtService.sign).toHaveBeenCalledWith({
                sub: 1,
                login: 'manager',
            });
        });
        it('should throw if user not found', async () => {
            usersService.findByLogin.mockResolvedValue(null);
            await expect(authService.login({ login: 'nonexistent', password: 'test' })).rejects.toThrow(common_1.UnauthorizedException);
        });
        it('should throw if password is wrong', async () => {
            usersService.findByLogin.mockResolvedValue(mockUser);
            await expect(authService.login({ login: 'manager', password: 'wrongpass' })).rejects.toThrow(common_1.UnauthorizedException);
        });
    });
    describe('validateUser', () => {
        it('should return user by id', async () => {
            usersService.findById.mockResolvedValue(mockUser);
            const result = await authService.validateUser(1);
            expect(result).toEqual(mockUser);
        });
    });
});
//# sourceMappingURL=auth.service.spec.js.map