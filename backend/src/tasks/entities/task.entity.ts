import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';
import { TaskPriority, TaskStatus } from '../../common/enums';
import { User } from '../../users/entities/user.entity';
import { Comment } from '../../comments/entities/comment.entity';
import { TaskActivity } from '../../activities/entities/task-activity.entity';

@Table({ tableName: 'tasks', timestamps: true })
export class Task extends Model {
  @Column({ type: DataType.STRING, allowNull: false })
  title: string;

  @Column({ type: DataType.TEXT, allowNull: true })
  description: string | null;

  @Column({
    type: DataType.ENUM(...Object.values(TaskStatus)),
    allowNull: false,
    defaultValue: TaskStatus.PENDING,
  })
  status: TaskStatus;

  @Column({
    type: DataType.ENUM(...Object.values(TaskPriority)),
    allowNull: false,
    defaultValue: TaskPriority.MEDIUM,
  })
  priority: TaskPriority;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: true, field: 'assigned_to' })
  assignedTo: number | null;

  @BelongsTo(() => User, { foreignKey: 'assignedTo', as: 'assignee' })
  assignee: User;

  @ForeignKey(() => User)
  @Column({ type: DataType.INTEGER, allowNull: false, field: 'created_by' })
  createdBy: number;

  @BelongsTo(() => User, { foreignKey: 'createdBy', as: 'creator' })
  creator: User;

  @Column({ type: DataType.DATE, allowNull: true, field: 'due_date' })
  dueDate: Date | null;

  @HasMany(() => Comment, { foreignKey: 'taskId', as: 'comments' })
  comments: Comment[];

  @HasMany(() => TaskActivity, { foreignKey: 'taskId', as: 'activities' })
  activities: TaskActivity[];
}
