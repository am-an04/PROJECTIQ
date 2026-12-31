import { Router } from 'express';
import { validateBody } from '../../middleware/validation.middleware';
import { authLimiter } from '../../middleware/rateLimit.middleware';
import { registerSchema, loginSchema, refreshTokenSchema } from './auth.schema';
import { registerHandler, loginHandler, refreshTokenHandler, logoutHandler } from './auth.controller';
import { authenticateJwt } from '../../middleware/auth.middleware';

const router = Router();

router.post('/register', authLimiter, validateBody(registerSchema), registerHandler);
router.post('/login', authLimiter, validateBody(loginSchema), loginHandler);
router.post('/refresh', validateBody(refreshTokenSchema), refreshTokenHandler);
router.post('/logout', authenticateJwt, logoutHandler);

export const authRoutes = router;
