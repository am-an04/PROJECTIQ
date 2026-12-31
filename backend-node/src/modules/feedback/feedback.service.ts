import { FeedbackModel } from './feedback.model';

export class FeedbackService {
  public async submitFeedback(
    userId: string,
    feedbackType: 'accepted' | 'rejected' | 'useful' | 'not_useful' | 'timeline_accurate' | 'timeline_inaccurate',
    projectId?: string,
    technologyId?: string,
    comments?: string
  ) {
    return await FeedbackModel.create({
      userId,
      projectId: projectId || undefined,
      technologyId,
      feedbackType,
      comments
    });
  }

  public async getFeedbackStats() {
    const acceptedCount = await FeedbackModel.countDocuments({ feedbackType: 'accepted' });
    const rejectedCount = await FeedbackModel.countDocuments({ feedbackType: 'rejected' });
    const total = acceptedCount + rejectedCount;

    return {
      acceptedCount,
      rejectedCount,
      acceptanceRate: total > 0 ? Math.round((acceptedCount / total) * 100) : 100
    };
  }
}

export const feedbackService = new FeedbackService();
