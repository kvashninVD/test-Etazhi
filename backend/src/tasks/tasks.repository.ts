import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, LessThan, Between, MoreThan } from 'typeorm';
import { Task } from './task.entity';

@Injectable()
export class TasksRepository {
  constructor(
    @InjectRepository(Task)
    private readonly repo: Repository<Task>,
  ) {}

  async findById(id: number): Promise<Task | null> {
    return this.repo.findOne({
      where: { id },
      relations: ['creator', 'assignee'],
    });
  }

  async findByUser(userId: number): Promise<Task[]> {
    return this.repo.find({
      where: [{ assigneeId: userId }, { creatorId: userId }],
      relations: ['creator', 'assignee'],
      order: { updatedAt: 'DESC' },
    });
  }

  async findByAssignees(assigneeIds: number[]): Promise<Task[]> {
    if (assigneeIds.length === 0) return [];
    return this.repo.find({
      where: { assigneeId: In(assigneeIds) },
      relations: ['creator', 'assignee'],
      order: { updatedAt: 'DESC' },
    });
  }

  async findAll(userIds: number[]): Promise<Task[]> {
    if (userIds.length === 0) return [];
    return this.repo.find({
      where: [
        { assigneeId: In(userIds) },
        { creatorId: In(userIds) },
      ],
      relations: ['creator', 'assignee'],
      order: { updatedAt: 'DESC' },
    });
  }

  async create(taskData: Partial<Task>): Promise<Task> {
    const task = this.repo.create(taskData);
    const saved = await this.repo.save(task);
    return this.findById(saved.id) as Promise<Task>;
  }

  async update(id: number, taskData: Partial<Task>): Promise<Task | null> {
    await this.repo.update(id, taskData);
    return this.findById(id);
  }

  async delete(id: number): Promise<void> {
    await this.repo.delete(id);
  }
}
