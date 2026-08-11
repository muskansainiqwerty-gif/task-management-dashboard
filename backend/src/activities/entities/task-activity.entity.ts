import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';
import { ActivityField } from '../../common/enums';
import { Task } from '../../tasks/entities/task.entity';
import { User } from '../../users/entities/user.entity';

@Table({ tableName: 'task_activities', timestamps: true, updatedAt: false })
export class TaskActivity extends Model {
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

  @Column({ type: DataType.ENUM(...Object.values(ActivityField)), allowNull: false, field: 'field_changed' })
  fieldChanged: ActivityField;

  @Column({ type: DataType.STRING, allowNull: true, field: 'old_value' })
  oldValue: string | null;

  @Column({ type: DataType.STRING, allowNull: true, field: 'new_value' })
  newValue: string | null;
}
