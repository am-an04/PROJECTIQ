import { Request, Response, NextFunction } from 'express';
import { architectureService } from './architecture.service';
import { requirementService } from '../../core/requirement/requirement.service';
import { scoringService } from '../../core/scoring/scoring.service';
import { sendSuccess } from '../../utils/response';

export const generateArchitectureHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const requirementResult = requirementService.analyzeRequirements(req.body);
    const ranking = scoringService.rank(req.body, requirementResult);
    const { recommendations } = ranking;

    const arch = await architectureService.generateArchitecture(
      req.body,
      requirementResult,
      recommendations,
      req.body.projectId
    );
    return sendSuccess(res, arch, 'Architecture generated successfully');
  } catch (error) {
    next(error);
  }
};
