import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  const path = req.path;
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`${req.method} ${path} ${res.statusCode} ${duration}ms`);
  });
  next();
};
