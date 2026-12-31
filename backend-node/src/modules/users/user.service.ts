import { UserModel, IUser } from './user.model';
import { NotFoundError } from '../../utils/errors';

export class UserService {
  public async getUserById(userId: string): Promise<IUser> {
    const user = await UserModel.findById(userId).select('-passwordHash -refreshToken');
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user;
  }

  public async getAllUsers(limit: number = 20, skip: number = 0): Promise<{ users: IUser[]; total: number }> {
    const [users, total] = await Promise.all([
      UserModel.find().select('-passwordHash -refreshToken').limit(limit).skip(skip).sort({ createdAt: -1 }),
      UserModel.countDocuments()
    ]);
    return { users, total };
  }
}

export const userService = new UserService();
