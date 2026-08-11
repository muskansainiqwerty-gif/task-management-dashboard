import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Comment } from './entities/comment.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class CommentsRepository {
  constructor(@InjectModel(Comment) private readonly commentModel: typeof Comment) {}

  findByTaskId(taskId: number) {
    return this.commentModel.findAll({
      where: { taskId },
      include: [{ model: User, attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'ASC']],
    });
  }

  create(data: { taskId: number; userId: number; comment: string }) {
    return this.commentModel.create(data as any);
  }
}
