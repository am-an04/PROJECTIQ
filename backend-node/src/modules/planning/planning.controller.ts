import { Request, Response, NextFunction } from 'express';
import { planningService } from './planning.service';
import { requirementService } from '../../core/requirement/requirement.service';
import { scoringService } from '../../core/scoring/scoring.service';
import { sendSuccess } from '../../utils/response';

export const generatePlanHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const requirementResult = requirementService.analyzeRequirements(req.body);
    const recommendations = scoringService.recommendTechnologies(
      req.body.projectType || 'Technical',
      requirementResult.detectedDomain,
      requirementResult.keywords,
      req.body.experienceLevel,
      req.body.expectedScale
    );

    const plan = await planningService.generatePlan(req.body, requirementResult, recommendations, req.body.projectId);
    return sendSuccess(res, plan, 'Development plan generated successfully');
  } catch (error) {
    next(error);
  }
};
