import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, WhereOptions } from 'sequelize';
import { Task } from './entities/task.entity';
import { User } from '../users/entities/user.entity';
import { QueryTasksDto } from './dto/query-tasks.dto';

const userAttributes = ['id', 'name', 'email'];

@Injectable()
export class TasksRepository {
  constructor(@InjectModel(Task) private readonly taskModel: typeof Task) {}

  async findAndCountAll(query: QueryTasksDto) {
    const { page = 1, limit = 20, status, priority, assignee, search, sortBy = 'createdAt', sortOrder = 'desc' } = query;

    const where: WhereOptions = {};
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assignee) where.assignedTo = assignee;
    if (search) {
      (where as any)[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
      ];
    }

    const { rows, count } = await this.taskModel.findAndCountAll({
      where,
      include: [
        { model: User, as: 'assignee', attributes: userAttributes },
        { model: User, as: 'creator', attributes: userAttributes },
      ],
      order: [[sortBy, sortOrder.toUpperCase()]],
      limit,
      offset: (page - 1) * limit,
      distinct: true,
    });

    return { rows, count };
  }

  findById(id: number) {
    return this.taskModel.findByPk(id, {
      include: [
        { model: User, as: 'assignee', attributes: userAttributes },
        { model: User, as: 'creator', attributes: userAttributes },
      ],
    });
  }

  create(data: Partial<Task>) {
    return this.taskModel.create(data as any);
  }

  async delete(id: number): Promise<boolean> {
    const deleted = await this.taskModel.destroy({ where: { id } });
    return deleted > 0;
  }

  countByStatus(status: string) {
    return this.taskModel.count({ where: { status } });
  }

  countTotal() {
    return this.taskModel.count();
  }

  countOverdue() {
    return this.taskModel.count({
      where: {
        dueDate: { [Op.lt]: new Date() },
        status: { [Op.ne]: 'completed' },
      },
    });
  }

  countAssignedTo(userId: number) {
    return this.taskModel.count({ where: { assignedTo: userId } });
  }
}
