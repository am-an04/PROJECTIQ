import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { userService } from './user.service';
import { sendSuccess, sendPaginated } from '../../utils/response';
import { getPaginationParams } from '../../utils/pagination';

export const getProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const user = await userService.getUserById(req.user!.userId);
    return sendSuccess(res, user, 'Profile retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const listUsers = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const params = getPaginationParams(req.query);
    const { users, total } = await userService.getAllUsers(params.limit, params.skip);
    return sendPaginated(res, users, params.page, params.limit, total, 'Users list retrieved');
  } catch (error) {
    next(error);
  }
};
