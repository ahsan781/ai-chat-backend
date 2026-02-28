import { Request, Response, NextFunction } from 'express';
import { QuotaExhaustedError } from '../../../domain/errors/QuotaExhaustedError';
import { UnauthorizedError } from '../../../domain/errors/UnauthorizedError';
import { logger } from '../../logging/logger';

export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
  };
}

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  logger.error('Error occurred:', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method
  });

  if (err instanceof QuotaExhaustedError) {
    return res.status(429).json({
      error: {
        code: 'QUOTA_EXHAUSTED',
        message: err.message
      }
    } as ErrorResponse);
  }

  if (err instanceof UnauthorizedError) {
    return res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: err.message
      }
    } as ErrorResponse);
  }

  // Default error
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred'
    }
  } as ErrorResponse);
};
