import { User } from '../users/user.entity';
export declare enum TaskPriority {
    HIGH = "high",
    MEDIUM = "medium",
    LOW = "low"
}
export declare enum TaskStatus {
    TODO = "todo",
    IN_PROGRESS = "in_progress",
    DONE = "done",
    CANCELLED = "cancelled"
}
export declare class Task {
    id: number;
    title: string;
    description: string;
    dueDate: Date;
    createdAt: Date;
    updatedAt: Date;
    priority: TaskPriority;
    status: TaskStatus;
    creatorId: number;
    assigneeId: number;
    creator: User;
    assignee: User;
}
