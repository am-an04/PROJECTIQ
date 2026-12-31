import { Router } from 'express';
import { generateArchitectureHandler } from './architecture.controller';
import { validateBody } from '../../middleware/validation.middleware';
import { createProjectSchema } from '../project/project.schema';

const router = Router();

router.post('/', validateBody(createProjectSchema.partial()), generateArchitectureHandler);

export const architectureRoutes = router;
