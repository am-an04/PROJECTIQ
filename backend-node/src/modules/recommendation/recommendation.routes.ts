import { Router } from 'express';
import { getRecommendationsHandler, compareTechnologiesHandler } from './recommendation.controller';
import { validateBody } from '../../middleware/validation.middleware';
import { reviewSchema, createProjectSchema } from '../project/project.schema';
import { z } from 'zod';

import { checkRequirements, review } from '../../core/requirement/clarification';
const router = Router();

router.post('/', validateBody(reviewSchema), checkRequirements, validateBody(createProjectSchema), getRecommendationsHandler);
router.post('/compare', validateBody(z.object({ technologies: z.array(z.string().trim().min(1)).min(2).max(20), project:reviewSchema.optional() })), compareTechnologiesHandler);

export const recommendationRoutes = router;
