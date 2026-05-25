import { UsersRepository } from './users.repository';
import { CreateUserDto, UserResponseDto } from './users.dto';
import { User } from './user.entity';
export declare class UsersService {
    private readonly usersRepository;
    constructor(usersRepository: UsersRepository);
    create(dto: CreateUserDto): Promise<UserResponseDto>;
    findById(id: number): Promise<User>;
    findByLogin(login: string): Promise<User | null>;
    findAll(): Promise<UserResponseDto[]>;
    getSubordinates(managerId: number): Promise<UserResponseDto[]>;
    getAllSubordinatesRecursive(managerId: number): Promise<User[]>;
    isSubordinate(managerId: number, userId: number): Promise<boolean>;
}
