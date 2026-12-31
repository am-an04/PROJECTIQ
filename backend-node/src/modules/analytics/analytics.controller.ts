import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { Response, NextFunction } from 'express';
import { analyticsService } from './analytics.service';
import { sendSuccess } from '../../utils/response';

export const getAnalyticsHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const stats = await analyticsService.getSystemAnalytics(req.user!.userId);
    return sendSuccess(res, stats, 'System analytics retrieved');
  } catch (error) {
    next(error);
  }
};
