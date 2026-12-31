import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { ValidationError } from '../utils/errors';

export const validateBody = (schema: ZodSchema) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issueDetails = error.issues.map(issue => ({
          field: issue.path.join('.'),
          message: issue.message
        }));
        return next(new ValidationError('Request validation failed', issueDetails));
      }
      next(error);
    }
  };
};

export const validateQuery = (schema: ZodSchema) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.query = schema.parse(req.query);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issueDetails = error.issues.map(issue => ({
          field: issue.path.join('.'),
          message: issue.message
        }));
        return next(new ValidationError('Query parameters validation failed', issueDetails));
      }
      next(error);
    }
  };
};

export const validateParams = (schema: ZodSchema) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.params = schema.parse(req.params);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issueDetails = error.issues.map(issue => ({
          field: issue.path.join('.'),
          message: issue.message
        }));
        return next(new ValidationError('URL parameters validation failed', issueDetails));
      }
      next(error);
    }
  };
};
