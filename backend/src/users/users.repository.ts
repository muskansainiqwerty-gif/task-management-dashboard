import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { User } from './entities/user.entity';
import { UserRole } from '../common/enums';

@Injectable()
export class UsersRepository {
  constructor(@InjectModel(User) private readonly userModel: typeof User) {}

  findAll(): Promise<User[]> {
    return this.userModel.findAll({ order: [['name', 'ASC']] });
  }

  findById(id: number): Promise<User | null> {
    return this.userModel.findByPk(id);
  }

  findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({ where: { email } });
  }

  create(data: { name: string; email: string; passwordHash: string; role: UserRole }): Promise<User> {
    return this.userModel.create(data as any);
  }

  async updateRole(id: number, role: UserRole): Promise<User | null> {
    const user = await this.userModel.findByPk(id);
    if (!user) return null;
    user.role = role;
    await user.save();
    return user;
  }
}
