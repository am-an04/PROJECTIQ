import { Request, Response, NextFunction } from 'express';
import { analyticsService } from './analytics.service';
import { sendSuccess } from '../../utils/response';

export const getAnalyticsHandler = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await analyticsService.getSystemAnalytics();
    return sendSuccess(res, stats, 'System analytics retrieved');
  } catch (error) {
    next(error);
  }
};
