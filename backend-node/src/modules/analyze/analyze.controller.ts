import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { analyzeService } from './analyze.service';
import { sendSuccess } from '../../utils/response';

export const analyzeProjectHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as AuthenticatedRequest).user?.userId;
    const projectId = req.body.projectId;
    const result = await analyzeService.analyzeProjectPipeline(req.body, userId, projectId);
    return sendSuccess(res, result, 'Complete project intelligence analysis generated successfully');
  } catch (error) {
    next(error);
  }
};
