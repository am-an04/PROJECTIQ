import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { sendError } from '../utils/response';
import { logger } from '../utils/logger';

export const globalErrorHandler = (err: any, req: Request, res: Response, _next: NextFunction): Response => {
  logger.error('[Request failed] ' + req.method + ' ' + req.path + ' ' + (err.name || 'Error'));
  if (err.type === 'entity.too.large') return sendError(res, 'Request exceeds 2 MB', 413);
  if (err.type === 'entity.parse.failed') return sendError(res, 'Malformed request body', 400);
  if (err.name === 'CastError') return sendError(res, 'Invalid request parameter', 400);

  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode, err.errors);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return sendError(res, `Duplicate value entered for ${field}`, 409);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors || {}).map((e: any) => e.message);
    return sendError(res, 'Database validation error', 400, errors);
  }

  return sendError(
    res,
    process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message || 'Server error',
    500,
  );
};
