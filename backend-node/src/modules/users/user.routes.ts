import { Router } from 'express';
import { authenticateJwt, authorizeRoles } from '../../middleware/auth.middleware';
import { getProfile, listUsers } from './user.controller';

const router = Router();

router.get('/me', authenticateJwt, getProfile);
router.get('/', authenticateJwt, authorizeRoles('admin'), listUsers);

export const userRoutes = router;
