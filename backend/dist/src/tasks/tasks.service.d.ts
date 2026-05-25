import { TasksRepository } from './tasks.repository';
import { UsersService } from '../users/users.service';
import { CreateTaskDto, UpdateTaskDto, TaskResponseDto } from './tasks.dto';
export declare class TasksService {
    private readonly tasksRepository;
    private readonly usersService;
    constructor(tasksRepository: TasksRepository, usersService: UsersService);
    create(creatorId: number, dto: CreateTaskDto): Promise<TaskResponseDto>;
    update(userId: number, taskId: number, dto: UpdateTaskDto): Promise<TaskResponseDto>;
    findById(taskId: number): Promise<TaskResponseDto>;
    findUserTasks(userId: number): Promise<TaskResponseDto[]>;
    findAllAccessibleTasks(userId: number): Promise<TaskResponseDto[]>;
    delete(userId: number, taskId: number): Promise<void>;
}
