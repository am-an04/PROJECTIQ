import { Request, Response, NextFunction } from 'express';
import { evaluationService } from './evaluation.service';
import { requirementService } from '../../core/requirement/requirement.service';
import { sendSuccess } from '../../utils/response';

export const evaluateProjectHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const requirementResult = requirementService.analyzeRequirements(req.body);
    const evaluation = await evaluationService.evaluateProject(req.body, requirementResult, undefined, req.body.projectId);
    return sendSuccess(res, evaluation, 'Project evaluation completed successfully');
  } catch (error) {
    next(error);
  }
};
