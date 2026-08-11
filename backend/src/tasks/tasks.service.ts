import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { TasksRepository } from './tasks.repository';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { QueryTasksDto } from './dto/query-tasks.dto';
import { ActivitiesService } from '../activities/activities.service';
import { ActivityField, UserRole } from '../common/enums';
import { PaginatedResult } from '../common/dto/pagination-query.dto';
import { Task } from './entities/task.entity';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';

@Injectable()
export class TasksService {
  constructor(
    private readonly tasksRepository: TasksRepository,
    private readonly activitiesService: ActivitiesService,
  ) {}

  async findAll(query: QueryTasksDto): Promise<PaginatedResult<Task>> {
    const { rows, count } = await this.tasksRepository.findAndCountAll(query);
    return { data: rows, total: count, page: query.page ?? 1, limit: query.limit ?? 20 };
  }

  async findById(id: number): Promise<Task> {
    const task = await this.tasksRepository.findById(id);
    if (!task) {
      throw new NotFoundException(`Task ${id} not found`);
    }
    return task;
  }

  create(dto: CreateTaskDto, currentUser: AuthenticatedUser): Promise<Task> {
    return this.tasksRepository.create({
      title: dto.title,
      description: dto.description ?? null,
      status: dto.status,
      priority: dto.priority,
      assignedTo: dto.assignedTo ?? null,
      dueDate: dto.dueDate ?? null,
      createdBy: currentUser.userId,
    } as Partial<Task>);
  }

  private canModify(task: Task, currentUser: AuthenticatedUser): boolean {
    if (currentUser.role === UserRole.ADMIN) return true;
    return task.createdBy === currentUser.userId || task.assignedTo === currentUser.userId;
  }

  private canDelete(task: Task, currentUser: AuthenticatedUser): boolean {
    if (currentUser.role === UserRole.ADMIN) return true;
    return task.createdBy === currentUser.userId;
  }

  async update(id: number, dto: UpdateTaskDto, currentUser: AuthenticatedUser): Promise<Task> {
    const task = await this.findById(id);
    if (!this.canModify(task, currentUser)) {
      throw new ForbiddenException('You do not have permission to modify this task');
    }

    const fieldChanges: Array<[ActivityField, unknown, unknown]> = [
      [ActivityField.STATUS, task.status, dto.status],
      [ActivityField.PRIORITY, task.priority, dto.priority],
      [ActivityField.ASSIGNED_TO, task.assignedTo, dto.assignedTo],
      [ActivityField.DUE_DATE, task.dueDate, dto.dueDate],
    ];

    if (dto.title !== undefined) task.title = dto.title;
    if (dto.description !== undefined) task.description = dto.description;
    if (dto.status !== undefined) task.status = dto.status;
    if (dto.priority !== undefined) task.priority = dto.priority;
    if (dto.assignedTo !== undefined) task.assignedTo = dto.assignedTo;
    if (dto.dueDate !== undefined) task.dueDate = dto.dueDate;

    await task.save();

    for (const [field, oldValue, newValue] of fieldChanges) {
      if (newValue !== undefined) {
        await this.activitiesService.log(id, currentUser.userId, field, oldValue, newValue);
      }
    }

    return this.findById(id);
  }

  async remove(id: number, currentUser: AuthenticatedUser): Promise<void> {
    const task = await this.findById(id);
    if (!this.canDelete(task, currentUser)) {
      throw new ForbiddenException('You do not have permission to delete this task');
    }
    await this.tasksRepository.delete(id);
  }

  async getActivities(taskId: number) {
    await this.findById(taskId);
    return this.activitiesService.findByTaskId(taskId);
  }
}
