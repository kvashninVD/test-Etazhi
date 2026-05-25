import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsDateString,
} from 'class-validator';
import { TaskPriority, TaskStatus } from './task.entity';

export class CreateTaskDto {
  @IsString()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsDateString()
  dueDate: string;

  @IsEnum(TaskPriority)
  @IsOptional()
  priority?: TaskPriority;

  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;

  @IsNumber()
  assigneeId: number;
}

export class UpdateTaskDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @IsEnum(TaskPriority)
  @IsOptional()
  priority?: TaskPriority;

  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;

  @IsNumber()
  @IsOptional()
  assigneeId?: number;
}

export class TaskResponseDto {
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
  creator: { id: number; firstName: string; lastName: string; patronymic: string } | null;
  assignee: { id: number; firstName: string; lastName: string; patronymic: string } | null;

  static fromEntity(task: any): TaskResponseDto {
    const dto = new TaskResponseDto();
    dto.id = task.id;
    dto.title = task.title;
    dto.description = task.description;
    dto.dueDate = task.dueDate;
    dto.createdAt = task.createdAt;
    dto.updatedAt = task.updatedAt;
    dto.priority = task.priority;
    dto.status = task.status;
    dto.creatorId = task.creatorId;
    dto.assigneeId = task.assigneeId;
    dto.creator = task.creator
      ? {
          id: task.creator.id,
          firstName: task.creator.firstName,
          lastName: task.creator.lastName,
          patronymic: task.creator.patronymic,
        }
      : null;
    dto.assignee = task.assignee
      ? {
          id: task.assignee.id,
          firstName: task.assignee.firstName,
          lastName: task.assignee.lastName,
          patronymic: task.assignee.patronymic,
        }
      : null;
    return dto;
  }
}
