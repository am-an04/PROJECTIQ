import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { dashboardService } from './dashboard.service';
import { sendSuccess } from '../../utils/response';

export const getDashboardHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const stats = await dashboardService.getDashboardStats(req.user!.userId, req.user!.role);
    return sendSuccess(res, stats, 'Dashboard statistics retrieved');
  } catch (error) {
    next(error);
  }
};
