import { Router } from 'express';
import { getRecommendationsHandler, compareTechnologiesHandler } from './recommendation.controller';
import { validateBody } from '../../middleware/validation.middleware';
import { createProjectSchema } from '../project/project.schema';
import { z } from 'zod';

const router = Router();

router.post('/', validateBody(createProjectSchema.partial()), getRecommendationsHandler);
router.post('/compare', validateBody(z.object({ technologies: z.array(z.string()).min(2) })), compareTechnologiesHandler);

export const recommendationRoutes = router;
