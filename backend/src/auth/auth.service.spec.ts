import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: Partial<Record<keyof UsersService, jest.Mock>>;
  let jwtService: Partial<Record<keyof JwtService, jest.Mock>>;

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

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
  });

  describe('login', () => {
    it('should return token on valid credentials', async () => {
      usersService.findByLogin!.mockResolvedValue(mockUser);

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
      usersService.findByLogin!.mockResolvedValue(null);

      await expect(
        authService.login({ login: 'nonexistent', password: 'test' }),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should throw if password is wrong', async () => {
      usersService.findByLogin!.mockResolvedValue(mockUser);

      await expect(
        authService.login({ login: 'manager', password: 'wrongpass' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('validateUser', () => {
    it('should return user by id', async () => {
      usersService.findById!.mockResolvedValue(mockUser);

      const result = await authService.validateUser(1);
      expect(result).toEqual(mockUser);
    });
  });
});
