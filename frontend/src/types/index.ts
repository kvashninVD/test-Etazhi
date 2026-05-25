export enum TaskPriority {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  DONE = 'done',
  CANCELLED = 'cancelled',
}

export interface UserShort {
  id: number;
  firstName: string;
  lastName: string;
  patronymic: string;
}

export interface User extends UserShort {
  login: string;
  managerId: number | null;
}

export interface Task {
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
  creator: UserShort;
  assignee: UserShort;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface CreateTaskData {
  title: string;
  description?: string;
  dueDate: string;
  priority?: TaskPriority;
  assigneeId: number;
}

export interface UpdateTaskData {
  title?: string;
  description?: string;
  dueDate?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  assigneeId?: number;
}
