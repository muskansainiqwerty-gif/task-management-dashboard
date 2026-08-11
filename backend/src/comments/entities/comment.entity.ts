import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';
import { Task } from '../../tasks/entities/task.entity';
import { User } from '../../users/entities/user.entity';

@Table({ tableName: 'comments', timestamps: true, updatedAt: false })
export class Comment extends Model {
  @ForeignKey(() => Task)
  @Column({ type: DataType.INTEGER, allowNull: false, field: 'task_id' })
  taskId: number;

  @BelongsTo(() => Task, { foreignKey: 'taskId' })
  task: Task;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false, field: 'user_id' })
  userId: number;

  @BelongsTo(() => User, { foreignKey: 'userId' })
  user: User;

  @Column({ type: DataType.TEXT, allowNull: false })
  comment: string;
}
