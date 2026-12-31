import { Router } from 'express';
import { generatePlanHandler } from './planning.controller';
import { validateBody } from '../../middleware/validation.middleware';
import { createProjectSchema } from '../project/project.schema';

const router = Router();

router.post('/', validateBody(createProjectSchema.partial()), generatePlanHandler);

export const planningRoutes = router;
