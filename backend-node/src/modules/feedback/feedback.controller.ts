import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { feedbackService } from './feedback.service';
import { sendSuccess } from '../../utils/response';

export const submitFeedbackHandler = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { feedbackType, projectId, technologyId, comments } = req.body;
    const doc = await feedbackService.submitFeedback(
      req.user!.userId,
      feedbackType,
      projectId,
      technologyId,
      comments
    );
    return sendSuccess(res, doc, 'Feedback submitted successfully', 201);
  } catch (error) {
    next(error);
  }
};
