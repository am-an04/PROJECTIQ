import { Router } from 'express';
import { authenticateJwt } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validation.middleware';
import { createProjectSchema, updateProjectSchema } from './project.schema';
import {
  createProjectHandler,
  listProjectsHandler,
  getProjectHandler,
  updateProjectHandler,
  deleteProjectHandler
} from './project.controller';

const router = Router();

router.use(authenticateJwt);

router.post('/', validateBody(createProjectSchema), createProjectHandler);
router.get('/', listProjectsHandler);
router.get('/:id', getProjectHandler);
router.put('/:id', validateBody(updateProjectSchema), updateProjectHandler);
router.delete('/:id', deleteProjectHandler);

export const projectRoutes = router;
