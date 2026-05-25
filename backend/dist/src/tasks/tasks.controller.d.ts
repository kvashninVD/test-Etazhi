import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto, TaskResponseDto } from './tasks.dto';
export declare class TasksController {
    private readonly tasksService;
    constructor(tasksService: TasksService);
    create(req: any, dto: CreateTaskDto): Promise<TaskResponseDto>;
    findAll(req: any): Promise<TaskResponseDto[]>;
    findMy(req: any): Promise<TaskResponseDto[]>;
    findOne(id: number): Promise<TaskResponseDto>;
    update(req: any, id: number, dto: UpdateTaskDto): Promise<TaskResponseDto>;
    delete(req: any, id: number): Promise<{
        message: string;
    }>;
}
