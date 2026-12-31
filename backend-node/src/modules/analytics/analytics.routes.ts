import { Router } from 'express';
import { getAnalyticsHandler } from './analytics.controller';
import { authenticateJwt } from '../../middleware/auth.middleware';

import { z } from 'zod';
import { createProjectSchema } from '../project/project.schema';
import { validateBody } from '../../middleware/validation.middleware';
import { requirementService } from '../../core/requirement/requirement.service';
import { mlService } from '../../core/ml/ml.service';
import { sendSuccess } from '../../utils/response';

const router = Router();

router.get('/', authenticateJwt, getAnalyticsHandler);

// Scenario changes are transient and never modify saved project results.
const scenario = createProjectSchema.extend({
  difficulty: z.enum(['Easy','Intermediate','Hard','Expert'])
});
router.post('/preview', authenticateJwt, validateBody(scenario), async (req, res, next) => {
  try {
    if(req.body.projectType!=='Technical') return res.status(422).json({success:false,message:'ML previews are limited to technical projects.'});
    const requirements = requirementService.analyzeRequirements(req.body);
    const predictions = await mlService.getProjectPredictions(req.body, {
      ...requirements, detectedDomain: req.body.domain, projectComplexity: req.body.difficulty
    });
    return sendSuccess(res, predictions);
  } catch (err) { next(err); }
});

export const analyticsRoutes = router;
