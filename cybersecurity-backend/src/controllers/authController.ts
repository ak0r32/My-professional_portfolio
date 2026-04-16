import { Request, Response } from 'express';
import { UserService } from '../services/userService';
import { IApiResponse } from '../types';
import { setAuthCookies, clearAuthCookies } from '../utils/auth';

export class AuthController {
  // Register new user
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const result = await UserService.createUser(req.body);

      if (!result.success) {
        res.status(400).json(result);
        return;
      }

      // Set authentication cookies
      if (result.data) {
        const tokens = await UserService.authenticateUser({
          email: req.body.email,
          password: req.body.password,
        });

        if (tokens.success && tokens.data) {
          setAuthCookies(res, tokens.data.tokens.accessToken, tokens.data.tokens.refreshToken);
        }
      }

      res.status(201).json(result);
    } catch (error) {
      const response: IApiResponse = {
        success: false,
        message: 'Registration failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
      res.status(500).json(response);
    }
  }

  // Login user
  static async login(req: Request, res: Response): Promise<void> {
    try {
      const result = await UserService.authenticateUser(req.body);

      if (!result.success) {
        res.status(401).json(result);
        return;
      }

      // Set authentication cookies
      if (result.data) {
        setAuthCookies(res, result.data.tokens.accessToken, result.data.tokens.refreshToken);
      }

      res.status(200).json(result);
    } catch (error) {
      const response: IApiResponse = {
        success: false,
        message: 'Login failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
      res.status(500).json(response);
    }
  }

  // Logout user
  static async logout(req: Request, res: Response): Promise<void> {
    try {
      if (req.user) {
        await UserService.logoutUser(req.user.userId);
      }

      // Clear authentication cookies
      clearAuthCookies(res);

      const response: IApiResponse = {
        success: true,
        message: 'Logout successful',
      };
      res.status(200).json(response);
    } catch (error) {
      const response: IApiResponse = {
        success: false,
        message: 'Logout failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
      res.status(500).json(response);
    }
  }

  // Get current user profile
  static async getProfile(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        const response: IApiResponse = {
          success: false,
          message: 'Authentication required',
          error: 'User not authenticated',
        };
        res.status(401).json(response);
        return;
      }

      const result = await UserService.getUserById(req.user.userId);
      res.status(result.success ? 200 : 404).json(result);
    } catch (error) {
      const response: IApiResponse = {
        success: false,
        message: 'Failed to get profile',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
      res.status(500).json(response);
    }
  }

  // Refresh tokens
  static async refreshTokens(req: Request, res: Response): Promise<void> {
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

      if (!req.user) {
        const response: IApiResponse = {
          success: false,
          message: 'Authentication required',
          error: 'User not authenticated',
        };
        res.status(401).json(response);
        return;
      }

      const result = await UserService.refreshTokens(req.user.userId, refreshToken);

      if (!result.success) {
        res.status(401).json(result);
        return;
      }

      // Set new authentication cookies
      if (result.data) {
        setAuthCookies(res, result.data.accessToken, result.data.refreshToken);
      }

      res.status(200).json(result);
    } catch (error) {
      const response: IApiResponse = {
        success: false,
        message: 'Token refresh failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
      res.status(500).json(response);
    }
  }
}