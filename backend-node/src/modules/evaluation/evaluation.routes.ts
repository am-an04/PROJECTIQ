import { Router } from 'express';
import { evaluateProjectHandler } from './evaluation.controller';
import { validateBody } from '../../middleware/validation.middleware';
import { createProjectSchema } from '../project/project.schema';

const router = Router();

router.post('/', validateBody(createProjectSchema.partial()), evaluateProjectHandler);

export const evaluationRoutes = router;
