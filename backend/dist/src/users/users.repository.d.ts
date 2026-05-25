import { Repository } from 'typeorm';
import { User } from './user.entity';
export declare class UsersRepository {
    private readonly repo;
    constructor(repo: Repository<User>);
    findById(id: number): Promise<User | null>;
    findByLogin(login: string): Promise<User | null>;
    findAll(): Promise<User[]>;
    findSubordinates(managerId: number): Promise<User[]>;
    findAllSubordinatesRecursive(managerId: number): Promise<User[]>;
    create(userData: Partial<User>): Promise<User>;
    update(id: number, userData: Partial<User>): Promise<User | null>;
}
