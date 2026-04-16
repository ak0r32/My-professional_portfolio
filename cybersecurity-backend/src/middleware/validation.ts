import { Request, Response, NextFunction } from 'express';
import { ZodError, ZodSchema } from 'zod';
import { IApiResponse } from '../types';

// Validation middleware factory
export const validate = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      // Validate request body, query, and params
      const data = {
        body: req.body,
        query: req.query,
        params: req.params,
      };

      const validatedData = schema.parse(data);
      
      // Replace request data with validated data
      req.body = validatedData.body || req.body;
      req.query = validatedData.query || req.query;
      req.params = validatedData.params || req.params;

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const response: IApiResponse = {
          success: false,
          message: 'Validation failed',
          error: 'Invalid input data',
          data: {
            errors: error.errors.map(err => ({
              field: err.path.join('.'),
              message: err.message,
            })),
          },
        };
        res.status(400).json(response);
        return;
      }

      // Handle other errors
      const response: IApiResponse = {
        success: false,
        message: 'Validation error',
        error: 'An unexpected validation error occurred',
      };
      res.status(500).json(response);
    }
  };
};

// Simplified validation middleware for request body only
export const validateRequest = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validatedData = schema.parse(req.body);
      req.body = validatedData;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const response: IApiResponse = {
          success: false,
          message: 'Validation failed',
          error: 'Invalid input data',
          data: {
            errors: error.errors.map(err => ({
              field: err.path.join('.'),
              message: err.message,
            })),
          },
        };
        res.status(400).json(response);
        return;
      }

      const response: IApiResponse = {
        success: false,
        message: 'Validation error',
        error: 'An unexpected validation error occurred',
      };
      res.status(500).json(response);
    }
  };
};

// File validation middleware
export const validateFileUpload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.file) {
    const response: IApiResponse = {
      success: false,
      message: 'File upload failed',
      error: 'No file uploaded',
    };
    res.status(400).json(response);
    return;
  }

  // Check file size (already handled by multer, but double-check)
  const maxSize = 50 * 1024 * 1024; // 50MB
  if (req.file.size > maxSize) {
    const response: IApiResponse = {
      success: false,
      message: 'File too large',
      error: `File size exceeds maximum limit of ${maxSize / (1024 * 1024)}MB`,
    };
    res.status(400).json(response);
    return;
  }

  // Check file type
  const allowedTypes = [
    'video/mp4',
    'video/mov',
    'video/avi',
    'video/webm',
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
  ];

  if (!allowedTypes.includes(req.file.mimetype)) {
    const response: IApiResponse = {
      success: false,
      message: 'Invalid file type',
      error: `Allowed types: ${allowedTypes.join(', ')}`,
    };
    res.status(400).json(response);
    return;
  }

  next();
};

// Error handling middleware
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', error);

  // Default error response
  let statusCode = 500;
  let message = 'Internal server error';
  let errorDetails = error.message;

  // Handle specific error types
  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation error';
  } else if (error.name === 'UnauthorizedError') {
    statusCode = 401;
    message = 'Unauthorized';
  } else if (error.name === 'ForbiddenError') {
    statusCode = 403;
    message = 'Forbidden';
  } else if (error.name === 'NotFoundError') {
    statusCode = 404;
    message = 'Resource not found';
  } else if (error.name === 'ConflictError') {
    statusCode = 409;
    message = 'Resource conflict';
  }

  // Don't expose internal errors in production
  if (process.env.NODE_ENV === 'production' && statusCode === 500) {
    errorDetails = 'An internal server error occurred';
  }

  const response: IApiResponse = {
    success: false,
    message,
    error: errorDetails,
  };

  res.status(statusCode).json(response);
};

// Not found middleware
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const response: IApiResponse = {
    success: false,
    message: 'Route not found',
    error: `Cannot ${req.method} ${req.originalUrl}`,
  };
  res.status(404).json(response);
};

// Async handler wrapper to catch async errors
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Request logging middleware
export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const start = Date.now();
  
  // Log request details
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  
  // Log response when finished
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
  });

  next();
};

// Security headers middleware
export const securityHeaders = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Set security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  
  // Content Security Policy (adjust based on your needs)
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');

  res.setHeader('Content-Security-Policy', csp);
  
  next();
};