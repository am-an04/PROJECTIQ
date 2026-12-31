import { Request, Response, NextFunction } from 'express';
import { recommendationService } from './recommendation.service';
import { sendSuccess } from '../../utils/response';

export const getRecommendationsHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await recommendationService.generateRecommendations(req.body, req.body.projectId);
    return sendSuccess(res, result, 'Technology recommendations generated successfully');
  } catch (error) {
    next(error);
  }
};

export const compareTechnologiesHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { technologies } = req.body;
    const result = recommendationService.compareTechnologies(technologies || [], req.body.project);
    return sendSuccess(res, result, 'Technology comparison completed');
  } catch (error) {
    next(error);
  }
};
