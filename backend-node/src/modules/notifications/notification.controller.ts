import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { notificationService } from './notification.service';
import { sendSuccess } from '../../utils/response';

export const listNotificationsHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const list = await notificationService.getUserNotifications(req.user!.userId);
    return sendSuccess(res, list, 'Notifications retrieved');
  } catch (error) {
    next(error);
  }
};

export const markReadHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await notificationService.markAsRead(req.params.id, req.user!.userId);
    return sendSuccess(res, null, 'Notification marked as read');
  } catch (error) {
    next(error);
  }
};
