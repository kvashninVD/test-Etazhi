import { Task } from '../tasks/task.entity';
export declare class User {
    id: number;
    firstName: string;
    lastName: string;
    patronymic: string;
    login: string;
    password: string;
    managerId: number;
    manager: User;
    subordinates: User[];
    createdTasks: Task[];
    assignedTasks: Task[];
}
