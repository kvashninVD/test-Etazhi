import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { UsersRepository } from './users.repository';
import { CreateUserDto, UserResponseDto } from './users.dto';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async create(dto: CreateUserDto): Promise<UserResponseDto> {
    const existing = await this.usersRepository.findByLogin(dto.login);
    if (existing) {
      throw new ConflictException('Пользователь с таким логином уже существует');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.usersRepository.create({
      ...dto,
      password: hashedPassword,
    });

    return UserResponseDto.fromEntity(user);
  }

  async findById(id: number): Promise<User> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }
    return user;
  }

  async findByLogin(login: string): Promise<User | null> {
    return this.usersRepository.findByLogin(login);
  }

  async findAll(): Promise<UserResponseDto[]> {
    const users = await this.usersRepository.findAll();
    return users.map(UserResponseDto.fromEntity);
  }

  async getSubordinates(managerId: number): Promise<UserResponseDto[]> {
    const subs = await this.usersRepository.findSubordinates(managerId);
    return subs.map(UserResponseDto.fromEntity);
  }

  async getAllSubordinatesRecursive(managerId: number): Promise<User[]> {
    return this.usersRepository.findAllSubordinatesRecursive(managerId);
  }

  async isSubordinate(managerId: number, userId: number): Promise<boolean> {
    const allSubs = await this.usersRepository.findAllSubordinatesRecursive(managerId);
    return allSubs.some((sub) => sub.id === userId);
  }
}
