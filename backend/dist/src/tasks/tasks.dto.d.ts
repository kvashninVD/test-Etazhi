import { TaskPriority, TaskStatus } from './task.entity';
export declare class CreateTaskDto {
    title: string;
    description?: string;
    dueDate: string;
    priority?: TaskPriority;
    status?: TaskStatus;
    assigneeId: number;
}
export declare class UpdateTaskDto {
    title?: string;
    description?: string;
    dueDate?: string;
    priority?: TaskPriority;
    status?: TaskStatus;
    assigneeId?: number;
}
export declare class TaskResponseDto {
    id: number;
    title: string;
    description: string;
    dueDate: string;
    createdAt: string;
    updatedAt: string;
    priority: TaskPriority;
    status: TaskStatus;
    creatorId: number;
    assigneeId: number;
    creator: {
        id: number;
        firstName: string;
        lastName: string;
        patronymic: string;
    } | null;
    assignee: {
        id: number;
        firstName: string;
        lastName: string;
        patronymic: string;
    } | null;
    static fromEntity(task: any): TaskResponseDto;
}
