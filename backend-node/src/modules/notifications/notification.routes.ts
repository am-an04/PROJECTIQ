import { Router } from 'express';
import { listNotificationsHandler, markReadHandler } from './notification.controller';
import { authenticateJwt } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticateJwt);
router.get('/', listNotificationsHandler);
router.put('/:id/read', markReadHandler);

export const notificationRoutes = router;
