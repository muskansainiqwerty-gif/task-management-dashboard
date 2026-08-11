import {
  Column,
  DataType,
  HasMany,
  Model,
  Table,
  Unique,
} from 'sequelize-typescript';
import { UserRole } from '../../common/enums';
import { Task } from '../../tasks/entities/task.entity';
import { Comment } from '../../comments/entities/comment.entity';
import { TaskActivity } from '../../activities/entities/task-activity.entity';

@Table({ tableName: 'users', timestamps: true, updatedAt: false })
export class User extends Model {
  @Column({ type: DataType.STRING, allowNull: false })
  name: string;

  @Unique
  @Column({ type: DataType.STRING, allowNull: false })
  email: string;

  @Column({ type: DataType.STRING, allowNull: false, field: 'password_hash' })
  passwordHash: string;

  @Column({
    type: DataType.ENUM(...Object.values(UserRole)),
    allowNull: false,
    defaultValue: UserRole.MEMBER,
  })
  role: UserRole;

  @HasMany(() => Task, { foreignKey: 'assignedTo', as: 'assignedTasks' })
  assignedTasks: Task[];

  @HasMany(() => Task, { foreignKey: 'createdBy', as: 'createdTasks' })
  createdTasks: Task[];

  @HasMany(() => Comment, { foreignKey: 'userId', as: 'comments' })
  comments: Comment[];

  @HasMany(() => TaskActivity, { foreignKey: 'userId', as: 'activities' })
  activities: TaskActivity[];

  toSafeJSON() {
    const { id, name, email, role, createdAt } = this.get({ plain: true }) as any;
    return { id, name, email, role, createdAt };
  }
}
