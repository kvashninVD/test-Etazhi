import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { TasksRepository } from './tasks.repository';
import { UsersService } from '../users/users.service';
import { CreateTaskDto, UpdateTaskDto, TaskResponseDto } from './tasks.dto';
import { Task, TaskStatus } from './task.entity';

@Injectable()
export class TasksService {
  constructor(
    private readonly tasksRepository: TasksRepository,
    private readonly usersService: UsersService,
  ) {}

  async create(
    creatorId: number,
    dto: CreateTaskDto,
  ): Promise<TaskResponseDto> {
    // Пользователь может назначить задачу себе или подчинённому
    if (dto.assigneeId !== creatorId) {
      const isSub = await this.usersService.isSubordinate(
        creatorId,
        dto.assigneeId,
      );
      if (!isSub) {
        throw new ForbiddenException(
          'Можно назначить задачу только себе или своему подчинённому',
        );
      }
    }

    const task = await this.tasksRepository.create({
      title: dto.title,
      description: dto.description || '',
      dueDate: new Date(dto.dueDate),
      priority: dto.priority,
      status: dto.status,
      creatorId,
      assigneeId: dto.assigneeId,
    });

    return TaskResponseDto.fromEntity(task);
  }

  async update(
    userId: number,
    taskId: number,
    dto: UpdateTaskDto,
  ): Promise<TaskResponseDto> {
    const task = await this.tasksRepository.findById(taskId);
    if (!task) {
      throw new NotFoundException('Задача не найдена');
    }

    // Если задачу создал руководитель текущего пользователя —
    // подчинённый может менять только статус
    const currentUser = await this.usersService.findById(userId);
    const isCreatedByManager = currentUser.managerId === task.creatorId;

    if (isCreatedByManager && task.creatorId !== userId) {
      // Подчинённый может менять только статус задачи руководителя
      const onlyStatusChanged =
        dto.status !== undefined &&
        !dto.title &&
        !dto.description &&
        !dto.dueDate &&
        !dto.priority &&
        dto.assigneeId === undefined;

      if (!onlyStatusChanged) {
        throw new ForbiddenException(
          'Вы можете изменить только статус задачи, созданной руководителем',
        );
      }
    }

    // Проверка права на изменение: создатель или ответственный
    if (task.creatorId !== userId && task.assigneeId !== userId) {
      // Может ли пользователь видеть эту задачу вообще?
      const isSubOfCreator = await this.usersService.isSubordinate(
        userId,
        task.creatorId,
      );
      const isSubOfAssignee = await this.usersService.isSubordinate(
        userId,
        task.assigneeId,
      );
      if (!isSubOfCreator && !isSubOfAssignee) {
        throw new ForbiddenException('У вас нет прав на редактирование этой задачи');
      }
    }

    // Проверка ответственного при изменении
    if (dto.assigneeId !== undefined && dto.assigneeId !== userId) {
      const isSub = await this.usersService.isSubordinate(userId, dto.assigneeId);
      if (!isSub) {
        throw new ForbiddenException(
          'Можно назначить ответственным только подчинённого',
        );
      }
    }

    const updateData: Partial<Task> = {};
    if (dto.title !== undefined) updateData.title = dto.title;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (dto.dueDate !== undefined) updateData.dueDate = new Date(dto.dueDate);
    if (dto.priority !== undefined) updateData.priority = dto.priority;
    if (dto.status !== undefined) updateData.status = dto.status;
    if (dto.assigneeId !== undefined) updateData.assigneeId = dto.assigneeId;

    const updated = await this.tasksRepository.update(taskId, updateData);
    return TaskResponseDto.fromEntity(updated);
  }

  async findById(taskId: number): Promise<TaskResponseDto> {
    const task = await this.tasksRepository.findById(taskId);
    if (!task) {
      throw new NotFoundException('Задача не найдена');
    }
    return TaskResponseDto.fromEntity(task);
  }

  async findUserTasks(userId: number): Promise<TaskResponseDto[]> {
    const tasks = await this.tasksRepository.findByUser(userId);
    return tasks.map(TaskResponseDto.fromEntity);
  }

  async findAllAccessibleTasks(userId: number): Promise<TaskResponseDto[]> {
    const subordinates = await this.usersService.getAllSubordinatesRecursive(userId);
    const allUserIds = [userId, ...subordinates.map((s) => s.id)];
    const tasks = await this.tasksRepository.findAll(allUserIds);
    return tasks.map(TaskResponseDto.fromEntity);
  }

  async delete(userId: number, taskId: number): Promise<void> {
    const task = await this.tasksRepository.findById(taskId);
    if (!task) {
      throw new NotFoundException('Задача не найдена');
    }
    if (task.creatorId !== userId) {
      throw new ForbiddenException('Только создатель может удалить задачу');
    }
    await this.tasksRepository.delete(taskId);
  }
}
