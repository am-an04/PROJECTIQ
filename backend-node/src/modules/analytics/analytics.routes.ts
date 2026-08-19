import { Router } from 'express';
import { getAnalyticsHandler } from './analytics.controller';
import { authenticateJwt } from '../../middleware/auth.middleware';

const router = Router();

router.get('/', authenticateJwt, getAnalyticsHandler);

export const analyticsRoutes = router;
