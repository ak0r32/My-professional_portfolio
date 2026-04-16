import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { IApiResponse } from '../types';

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', {
    message: error.message,
    stack: error.stack,
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString(),
  });

  // Handle Zod validation errors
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
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'production' 
      ? 'Something went wrong' 
      : error.message,
  };
  
  res.status(500).json(response);
};