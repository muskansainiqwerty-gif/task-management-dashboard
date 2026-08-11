import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CommentsRepository } from './comments.repository';
import { Task } from '../tasks/entities/task.entity';

@Injectable()
export class CommentsService {
  constructor(
    private readonly commentsRepository: CommentsRepository,
    @InjectModel(Task) private readonly taskModel: typeof Task,
  ) {}

  private async assertTaskExists(taskId: number) {
    const task = await this.taskModel.findByPk(taskId);
    if (!task) {
      throw new NotFoundException(`Task ${taskId} not found`);
    }
  }

  async findByTaskId(taskId: number) {
    await this.assertTaskExists(taskId);
    return this.commentsRepository.findByTaskId(taskId);
  }

  async create(taskId: number, userId: number, comment: string) {
    await this.assertTaskExists(taskId);
    return this.commentsRepository.create({ taskId, userId, comment });
  }
}
