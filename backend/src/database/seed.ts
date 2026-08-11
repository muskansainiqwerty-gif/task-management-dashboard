import 'dotenv/config';
import { Sequelize } from 'sequelize-typescript';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { Task } from '../tasks/entities/task.entity';
import { Comment } from '../comments/entities/comment.entity';
import { TaskActivity } from '../activities/entities/task-activity.entity';
import { UserRole, TaskStatus, TaskPriority, ActivityField } from '../common/enums';

const DAY_MS = 86_400_000;

async function seed() {
  const sequelize = new Sequelize({
    dialect: 'mysql',
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    username: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'task_dashboard',
    models: [User, Task, Comment, TaskActivity],
    logging: false,
  });

  await sequelize.sync();

  const existingAdmin = await User.findOne({ where: { email: 'admin@example.com' } });
  if (existingAdmin) {
    console.log('Seed data already present, skipping.');
    await sequelize.close();
    return;
  }

  const passwordHash = await bcrypt.hash('Password123!', 10);

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@example.com',
    passwordHash,
    role: UserRole.ADMIN,
  } as any);
  const alice = await User.create({
    name: 'Alice Johnson',
    email: 'alice@example.com',
    passwordHash,
    role: UserRole.MEMBER,
  } as any);
  const bob = await User.create({
    name: 'Bob Singh',
    email: 'bob@example.com',
    passwordHash,
    role: UserRole.MEMBER,
  } as any);

  const tasks = await Task.bulkCreate(
    [
      {
        title: 'Set up CI pipeline',
        description: 'Configure GitHub Actions for build and test on every push.',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        assignedTo: alice.id,
        createdBy: admin.id,
        dueDate: new Date(Date.now() + 3 * DAY_MS),
      },
      {
        title: 'Design onboarding flow',
        description: 'Wireframes for the new-user onboarding experience.',
        status: TaskStatus.PENDING,
        priority: TaskPriority.MEDIUM,
        assignedTo: bob.id,
        createdBy: admin.id,
        dueDate: new Date(Date.now() + 7 * DAY_MS),
      },
      {
        title: 'Fix intermittent login bug',
        description: 'Some users are getting logged out randomly after a few minutes.',
        status: TaskStatus.BLOCKED,
        priority: TaskPriority.URGENT,
        assignedTo: alice.id,
        createdBy: bob.id,
        dueDate: new Date(Date.now() - 2 * DAY_MS),
      },
      {
        title: 'Write API documentation',
        description: 'Document all REST endpoints with request/response examples.',
        status: TaskStatus.COMPLETED,
        priority: TaskPriority.LOW,
        assignedTo: bob.id,
        createdBy: admin.id,
        dueDate: new Date(Date.now() - 5 * DAY_MS),
      },
      {
        title: 'Migrate database to MySQL',
        description: 'Move the dev database from SQLite to MySQL and verify data integrity.',
        status: TaskStatus.PENDING,
        priority: TaskPriority.HIGH,
        assignedTo: admin.id,
        createdBy: admin.id,
        dueDate: new Date(Date.now() + 1 * DAY_MS),
      },
    ] as any,
  );

  await Comment.bulkCreate([
    { taskId: tasks[0].id, userId: admin.id, comment: "Let's prioritize this before the release." },
    { taskId: tasks[0].id, userId: alice.id, comment: 'Working on it, should be done by Friday.' },
    { taskId: tasks[2].id, userId: bob.id, comment: 'Reproduced on staging, investigating root cause now.' },
  ] as any);

  await TaskActivity.bulkCreate([
    {
      taskId: tasks[0].id,
      userId: admin.id,
      fieldChanged: ActivityField.STATUS,
      oldValue: TaskStatus.PENDING,
      newValue: TaskStatus.IN_PROGRESS,
    },
    {
      taskId: tasks[2].id,
      userId: bob.id,
      fieldChanged: ActivityField.PRIORITY,
      oldValue: TaskPriority.HIGH,
      newValue: TaskPriority.URGENT,
    },
  ] as any);

  console.log('Seed data created successfully:');
  console.log('  Admin:  admin@example.com / Password123!');
  console.log('  Member: alice@example.com / Password123!');
  console.log('  Member: bob@example.com   / Password123!');

  await sequelize.close();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
