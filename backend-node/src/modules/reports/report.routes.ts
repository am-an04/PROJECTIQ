import { Router } from 'express';
import { generateReportHandler } from './report.controller';
import { authenticateJwt } from '../../middleware/auth.middleware';

const router = Router();

router.post('/', authenticateJwt, generateReportHandler);

export const reportRoutes = router;
