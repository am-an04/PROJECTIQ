import { Router } from 'express';
import { analyzeProjectHandler } from './analyze.controller';
import { validateBody } from '../../middleware/validation.middleware';
import { createProjectSchema } from '../project/project.schema';

const router = Router();

router.post('/', validateBody(createProjectSchema), analyzeProjectHandler);

export const analyzeRoutes = router;
