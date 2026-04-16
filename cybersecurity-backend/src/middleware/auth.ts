import { Request, Response, NextFunction } from 'express';
import { verifyToken, extractTokenFromHeader } from '../utils/auth';
import { IApiResponse } from '../types';
import prisma from '../config/database';

// Authentication middleware
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get token from cookies or Authorization header
    let token = req.cookies?.accessToken;
    
    if (!token) {
      const authHeader = req.headers.authorization;
      token = extractTokenFromHeader(authHeader);
    }

    if (!token) {
      const response: IApiResponse = {
        success: false,
        message: 'Authentication required',
        error: 'No authentication token provided',
      };
      res.status(401).json(response);
      return;
    }

    // Verify token
    const payload = verifyToken(token);
    
    // Check if user exists and is active
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
      },
    });

    if (!user) {
      const response: IApiResponse = {
        success: false,
        message: 'Authentication failed',
        error: 'User not found',
      };
      res.status(401).json(response);
      return;
    }

    if (!user.isActive) {
      const response: IApiResponse = {
        success: false,
        message: 'Account disabled',
        error: 'Your account has been disabled',
      };
      res.status(403).json(response);
      return;
    }

    // Attach user to request
    req.user = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    const response: IApiResponse = {
      success: false,
      message: 'Authentication failed',
      error: error instanceof Error ? error.message : 'Invalid token',
    };
    res.status(401).json(response);
  }
};

// Role-based authorization middleware
export const authorize = (...allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      const response: IApiResponse = {
        success: false,
        message: 'Authentication required',
        error: 'User not authenticated',
      };
      res.status(401).json(response);
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      const response: IApiResponse = {
        success: false,
        message: 'Access denied',
        error: 'Insufficient permissions',
      };
      res.status(403).json(response);
      return;
    }

    next();
  };
};

// Refresh token middleware
export const refreshTokenMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      const response: IApiResponse = {
        success: false,
        message: 'Refresh token required',
        error: 'No refresh token provided',
      };
      res.status(401).json(response);
      return;
    }

    // Verify refresh token
    const payload = verifyToken(refreshToken, true);

    // Check if user exists and refresh token is valid
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        refreshToken: true,
        refreshTokenExpiry: true,
      },
    });

    if (!user) {
      const response: IApiResponse = {
        success: false,
        message: 'Authentication failed',
        error: 'User not found',
      };
      res.status(401).json(response);
      return;
    }

    if (!user.isActive) {
      const response: IApiResponse = {
        success: false,
        message: 'Account disabled',
        error: 'Your account has been disabled',
      };
      res.status(403).json(response);
      return;
    }

    // Check if refresh token matches and is not expired
    if (user.refreshToken !== refreshToken) {
      const response: IApiResponse = {
        success: false,
        message: 'Invalid refresh token',
        error: 'Refresh token does not match',
      };
      res.status(401).json(response);
      return;
    }

    if (user.refreshTokenExpiry && user.refreshTokenExpiry < new Date()) {
      const response: IApiResponse = {
        success: false,
        message: 'Refresh token expired',
        error: 'Please login again',
      };
      res.status(401).json(response);
      return;
    }

    // Attach user to request
    req.user = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    const response: IApiResponse = {
      success: false,
      message: 'Token refresh failed',
      error: error instanceof Error ? error.message : 'Invalid refresh token',
    };
    res.status(401).json(response);
  }
};

// Optional authentication middleware (doesn't fail if no token)
export const optionalAuthenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Get token from cookies or Authorization header
    let token = req.cookies?.accessToken;
    
    if (!token) {
      const authHeader = req.headers.authorization;
      token = extractTokenFromHeader(authHeader);
    }

    if (!token) {
      // No token, continue without user
      next();
      return;
    }

    // Verify token
    const payload = verifyToken(token);
    
    // Check if user exists and is active
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
      },
    });

    if (user && user.isActive) {
      // Attach user to request
      req.user = {
        userId: user.id,
        email: user.email,
        role: user.role,
      };
    }

    next();
  } catch (error) {
    // Invalid token, continue without user
    next();
  }
};

// Rate limiting middleware (already handled by express-rate-limit)
// This is just a wrapper for consistency
export const rateLimitMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Rate limiting is handled at the app level
  next();
};