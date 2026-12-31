import { Router } from 'express';
import { getDashboardHandler } from './dashboard.controller';
import { authenticateJwt } from '../../middleware/auth.middleware';

const router = Router();

router.get('/stats', authenticateJwt, getDashboardHandler);

export const dashboardRoutes = router;
