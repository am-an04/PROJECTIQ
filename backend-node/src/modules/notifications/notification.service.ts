import { NotificationModel, INotification } from './notification.model';

export class NotificationService {
  public async createNotification(
    userId: string,
    title: string,
    message: string,
    type: 'project_update' | 'report_completion' | 'evaluation_completion' | 'system' = 'system'
  ): Promise<INotification> {
    return await NotificationModel.create({ userId, title, message, type });
  }

  public async getUserNotifications(userId: string): Promise<INotification[]> {
    return await NotificationModel.find({ userId }).sort({ createdAt: -1 }).limit(20);
  }

  public async markAsRead(notificationId: string, userId: string): Promise<void> {
    await NotificationModel.updateOne({ _id: notificationId, userId }, { $set: { isRead: true } });
  }
}

export const notificationService = new NotificationService();
