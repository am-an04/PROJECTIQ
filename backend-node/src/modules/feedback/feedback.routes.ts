import { Router } from 'express';
import { submitFeedbackHandler } from './feedback.controller';
import { authenticateJwt } from '../../middleware/auth.middleware';
import { validateBody } from '../../middleware/validation.middleware';
import { z } from 'zod';

const router = Router();

const feedbackSchema = z.object({
  feedbackType: z.enum(['accepted', 'rejected', 'useful', 'not_useful', 'timeline_accurate', 'timeline_inaccurate']),
  projectId: z.string().optional(),
  technologyId: z.string().optional(),
  comments: z.string().optional()
});

router.post('/', authenticateJwt, validateBody(feedbackSchema), submitFeedbackHandler);

export const feedbackRoutes = router;
