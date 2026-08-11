import { Injectable } from '@nestjs/common';
import { TasksRepository } from '../tasks/tasks.repository';
import { TaskStatus } from '../common/enums';

@Injectable()
export class DashboardService {
  constructor(private readonly tasksRepository: TasksRepository) {}

  async getSummary(currentUserId: number) {
    const [total, pending, inProgress, completed, blocked, overdue, assignedToMe] = await Promise.all([
      this.tasksRepository.countTotal(),
      this.tasksRepository.countByStatus(TaskStatus.PENDING),
      this.tasksRepository.countByStatus(TaskStatus.IN_PROGRESS),
      this.tasksRepository.countByStatus(TaskStatus.COMPLETED),
      this.tasksRepository.countByStatus(TaskStatus.BLOCKED),
      this.tasksRepository.countOverdue(),
      this.tasksRepository.countAssignedTo(currentUserId),
    ]);

    return {
      total,
      pending,
      inProgress,
      completed,
      blocked,
      overdue,
      assignedToMe,
    };
  }
}
