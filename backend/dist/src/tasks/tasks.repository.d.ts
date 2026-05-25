import { Repository } from 'typeorm';
import { Task } from './task.entity';
export declare class TasksRepository {
    private readonly repo;
    constructor(repo: Repository<Task>);
    findById(id: number): Promise<Task | null>;
    findByUser(userId: number): Promise<Task[]>;
    findByAssignees(assigneeIds: number[]): Promise<Task[]>;
    findAll(userIds: number[]): Promise<Task[]>;
    create(taskData: Partial<Task>): Promise<Task>;
    update(id: number, taskData: Partial<Task>): Promise<Task | null>;
    delete(id: number): Promise<void>;
}
