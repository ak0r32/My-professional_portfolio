import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { Response } from 'express';
import { IUser, IJWTPayload } from '../types';
import { jwtConfig } from '../config/env';

// Password hashing
export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

// Password verification
export const verifyPassword = async (
  password: string,
  hash: string
): Promise<boolean> => {
  return await bcrypt.compare(password, hash);
};

// Generate JWT tokens
export const generateTokens = (user: IUser): { accessToken: string; refreshToken: string } => {
  const accessTokenPayload: IJWTPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  const refreshTokenPayload = {
    ...accessTokenPayload,
    tokenId: uuidv4(),
  };

  const accessToken = jwt.sign(
    accessTokenPayload,
    jwtConfig.secret,
    { expiresIn: jwtConfig.accessTokenExpiry }
  );

  const refreshToken = jwt.sign(
    refreshTokenPayload,
    jwtConfig.refreshSecret,
    { expiresIn: jwtConfig.refreshTokenExpiry }
  );

  return { accessToken, refreshToken };
};

// Verify JWT token
export const verifyToken = (token: string, isRefresh = false): IJWTPayload => {
  try {
    const secret = isRefresh ? jwtConfig.refreshSecret : jwtConfig.secret;
    const payload = jwt.verify(token, secret) as IJWTPayload;
    return payload;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Token expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Invalid token');
    }
    throw error;
  }
};

// Set authentication cookies
export const setAuthCookies = (
  res: Response,
  accessToken: string,
  refreshToken: string
): void => {
  res.cookie('accessToken', accessToken, {
    ...jwtConfig.cookieOptions,
    maxAge: 15 * 60 * 1000, // 15 minutes
  });

  res.cookie('refreshToken', refreshToken, {
    ...jwtConfig.cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

// Clear authentication cookies
export const clearAuthCookies = (res: Response): void => {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
};

// Extract token from request
export const extractTokenFromHeader = (authHeader: string | undefined): string | null => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
};

// Password strength validation
export const validatePasswordStrength = (password: string): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (!/[@$!%*?&]/.test(password)) {
    errors.push('Password must contain at least one special character (@$!%*?&)');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

// Generate password reset token
export const generatePasswordResetToken = (userId: string): string => {
  const payload = {
    userId,
    type: 'password_reset',
    timestamp: Date.now(),
  };

  return jwt.sign(
    payload,
    jwtConfig.secret,
    { expiresIn: '1h' }
  );
};

// Verify password reset token
export const verifyPasswordResetToken = (token: string): { userId: string; timestamp: number } => {
  try {
    const payload = jwt.verify(token, jwtConfig.secret) as any;
    
    if (payload.type !== 'password_reset') {
      throw new Error('Invalid token type');
    }

    // Check if token is older than 1 hour
    const tokenAge = Date.now() - payload.timestamp;
    if (tokenAge > 60 * 60 * 1000) {
      throw new Error('Token expired');
    }

    return {
      userId: payload.userId,
      timestamp: payload.timestamp,
    };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error('Token expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new Error('Invalid token');
    }
    throw error;
  }
};