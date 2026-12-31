import { Router } from 'express';
import { analyzeProjectHandler } from './analyze.controller';
import { validateBody } from '../../middleware/validation.middleware';
import { reviewSchema, createProjectSchema } from '../project/project.schema';

import { checkRequirements, review } from '../../core/requirement/clarification';
const router = Router();

router.post('/', validateBody(reviewSchema), checkRequirements, validateBody(createProjectSchema), analyzeProjectHandler);

export const analyzeRoutes = router;
