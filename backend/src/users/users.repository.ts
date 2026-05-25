import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  async findById(id: number): Promise<User | null> {
    return this.repo.findOne({
      where: { id },
      relations: ['manager', 'subordinates'],
    });
  }

  async findByLogin(login: string): Promise<User | null> {
    return this.repo.findOne({ where: { login } });
  }

  async findAll(): Promise<User[]> {
    return this.repo.find({
      relations: ['manager'],
      select: ['id', 'firstName', 'lastName', 'patronymic', 'login', 'managerId'],
    });
  }

  async findSubordinates(managerId: number): Promise<User[]> {
    return this.repo.find({ where: { managerId } });
  }

  async findAllSubordinatesRecursive(managerId: number): Promise<User[]> {
    const directSubs = await this.findSubordinates(managerId);
    let allSubs = [...directSubs];
    for (const sub of directSubs) {
      const nested = await this.findAllSubordinatesRecursive(sub.id);
      allSubs = allSubs.concat(nested);
    }
    return allSubs;
  }

  async create(userData: Partial<User>): Promise<User> {
    const user = this.repo.create(userData);
    return this.repo.save(user);
  }

  async update(id: number, userData: Partial<User>): Promise<User | null> {
    await this.repo.update(id, userData);
    return this.findById(id);
  }
}
