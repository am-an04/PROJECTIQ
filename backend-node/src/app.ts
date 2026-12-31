import mongoose from 'mongoose';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { requestLogger } from './middleware/logging.middleware';
import { globalErrorHandler } from './middleware/error.middleware';
import { apiLimiter } from './middleware/rateLimit.middleware';

import { authenticateJwt } from './middleware/auth.middleware';
import { authRoutes } from './modules/authentication/auth.routes';
import { userRoutes } from './modules/users/user.routes';
import { projectRoutes } from './modules/project/project.routes';
import { recommendationRoutes } from './modules/recommendation/recommendation.routes';
import { planningRoutes } from './modules/planning/planning.routes';
import { architectureRoutes } from './modules/architecture/architecture.routes';
import { evaluationRoutes } from './modules/evaluation/evaluation.routes';
import { analyticsRoutes } from './modules/analytics/analytics.routes';
import { reportRoutes } from './modules/reports/report.routes';
import { dashboardRoutes } from './modules/dashboard/dashboard.routes';
import { feedbackRoutes } from './modules/feedback/feedback.routes';
import { notificationRoutes } from './modules/notifications/notification.routes';
import { analyzeRoutes } from './modules/analyze/analyze.routes';

const app = express();

// Global Middlewares
if (env.TRUST_PROXY_HOPS) app.set('trust proxy', env.TRUST_PROXY_HOPS);
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        'connect-src': [
          "'self'",
          'https://api.github.com',
          'https://api.openai.com',
          'https://generativelanguage.googleapis.com',
        ],
        'upgrade-insecure-requests': null,
        'img-src': ["'self'", 'data:', 'blob:', 'https:'],
      },
    },
  }),
);
app.use(cors({ origin: env.origins }));
app.use(
  '/api',
  (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  },
  apiLimiter,
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(requestLogger);

// Health Check Routes
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'online',
    service: 'ProjectIQ Node.js Gateway',
    timestamp: new Date().toISOString(),
  });
});

app.get('/health/ready', (_req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({
    ready,
    environment: env.NODE_ENV,
  });
});

// Mount Canonical API v1 Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/recommendations', authenticateJwt, recommendationRoutes);
app.use('/api/v1/planning', authenticateJwt, planningRoutes);
app.use('/api/v1/architecture', authenticateJwt, architectureRoutes);
app.use('/api/v1/evaluation', authenticateJwt, evaluationRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/feedback', feedbackRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/analyze', authenticateJwt, analyzeRoutes);

// 404 Handler
if (env.SERVE_WEB === 'true') {
  const web = path.resolve(__dirname, '../web');
  app.use('/assets', express.static(path.join(web, 'assets'), { immutable: true, maxAge: '1y' }));
  app.use(express.static(web, { index: false }));
  app.get(/^\/(?!api(?:\/|$)|assets(?:\/|$)|health(?:\/|$)).*/, (req, res, next) => {
    if (!req.accepts('html') || path.extname(req.path)) return next();
    res.set('Cache-Control', 'no-cache').sendFile(path.join(web, 'index.html'));
  });
}
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Requested API endpoint not found',
  });
});

// Global Error Handler
app.use(globalErrorHandler);

export default app;
