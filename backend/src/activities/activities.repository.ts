import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { TaskActivity } from './entities/task-activity.entity';
import { ActivityField } from '../common/enums';
import { User } from '../users/entities/user.entity';

@Injectable()
export class ActivitiesRepository {
  constructor(@InjectModel(TaskActivity) private readonly activityModel: typeof TaskActivity) {}

  log(data: {
    taskId: number;
    userId: number;
    fieldChanged: ActivityField;
    oldValue: string | null;
    newValue: string | null;
  }) {
    return this.activityModel.create(data as any);
  }

  findByTaskId(taskId: number) {
    return this.activityModel.findAll({
      where: { taskId },
      include: [{ model: User, attributes: ['id', 'name', 'email'] }],
      order: [['createdAt', 'ASC']],
    });
  }
}
