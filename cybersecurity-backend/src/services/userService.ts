import prisma from '../config/database';
import { 
  hashPassword, 
  verifyPassword, 
  generateTokens,
  validatePasswordStrength 
} from '../utils/auth';
import { 
  IUserCreate, 
  IUserLogin, 
  IUserUpdate, 
  IUserResponse,
  IApiResponse 
} from '../types';
import { userRegisterSchema, userLoginSchema, userUpdateSchema } from '../utils/validation';

export class UserService {
  // Create a new user
  static async createUser(userData: IUserCreate): Promise<IApiResponse<IUserResponse>> {
    try {
      // Validate input
      const validatedData = userRegisterSchema.parse(userData);

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: validatedData.email },
      });

      if (existingUser) {
        return {
          success: false,
          message: 'User already exists',
          error: 'A user with this email already exists',
        };
      }

      // Validate password strength
      const passwordValidation = validatePasswordStrength(validatedData.password);
      if (!passwordValidation.valid) {
        return {
          success: false,
          message: 'Weak password',
          error: 'Password does not meet security requirements',
          data: { errors: passwordValidation.errors },
        };
      }

      // Hash password
      const passwordHash = await hashPassword(validatedData.password);

      // Create user
      const user = await prisma.user.create({
        data: {
          email: validatedData.email,
          name: validatedData.name,
          passwordHash,
          role: validatedData.role || 'MEMBER',
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
          lastLogin: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      // Create audit log
      await prisma.auditLog.create({
        data: {
          userEmail: user.email,
          userRole: user.role,
          action: 'CREATE',
          entityType: 'USER',
          entityId: user.id,
          details: JSON.stringify({ action: 'User registration' }), // Convert to string for SQLite
        },
      });

      return {
        success: true,
        message: 'User created successfully',
        data: user,
      };
    } catch (error) {
      console.error('Error creating user:', error);
      return {
        success: false,
        message: 'Failed to create user',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Authenticate user
  static async authenticateUser(loginData: IUserLogin): Promise<IApiResponse<{ user: IUserResponse; tokens: { accessToken: string; refreshToken: string } }>> {
    try {
      // Validate input
      const validatedData = userLoginSchema.parse(loginData);

      // Find user
      const user = await prisma.user.findUnique({
        where: { email: validatedData.email },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
          passwordHash: true,
          lastLogin: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      if (!user) {
        return {
          success: false,
          message: 'Authentication failed',
          error: 'Invalid email or password',
        };
      }

      // Check if account is active
      if (!user.isActive) {
        return {
          success: false,
          message: 'Account disabled',
          error: 'Your account has been disabled',
        };
      }

      // Verify password
      const passwordValid = await verifyPassword(validatedData.password, user.passwordHash);
      if (!passwordValid) {
        // Create audit log for failed login
        await prisma.auditLog.create({
          data: {
            userEmail: user.email,
            userRole: user.role,
            action: 'LOGIN_FAILED',
            entityType: 'USER',
            entityId: user.id,
            details: JSON.stringify({ reason: 'Invalid password' }), // Convert to string for SQLite
          },
        });

        return {
          success: false,
          message: 'Authentication failed',
          error: 'Invalid email or password',
        };
      }

      // Generate tokens
      const tokens = generateTokens(user);

      // Update user last login and refresh token
      await prisma.user.update({
        where: { id: user.id },
        data: {
          lastLogin: new Date(),
          refreshToken: tokens.refreshToken,
          refreshTokenExpiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        },
      });

      // Create audit log for successful login
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          userEmail: user.email,
          userRole: user.role,
          action: 'LOGIN',
          entityType: 'USER',
          entityId: user.id,
          details: JSON.stringify({ action: 'User login' }), // Convert to string for SQLite
        },
      });

      // Remove password hash from response
      const { passwordHash, ...userWithoutPassword } = user;

      return {
        success: true,
        message: 'Login successful',
        data: {
          user: userWithoutPassword,
          tokens,
        },
      };
    } catch (error) {
      console.error('Error authenticating user:', error);
      return {
        success: false,
        message: 'Authentication failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Get user by ID
  static async getUserById(userId: string): Promise<IApiResponse<IUserResponse>> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
          lastLogin: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      if (!user) {
        return {
          success: false,
          message: 'User not found',
          error: 'User does not exist',
        };
      }

      return {
        success: true,
        message: 'User retrieved successfully',
        data: user,
      };
    } catch (error) {
      console.error('Error getting user:', error);
      return {
        success: false,
        message: 'Failed to retrieve user',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Update user
  static async updateUser(userId: string, updateData: IUserUpdate): Promise<IApiResponse<IUserResponse>> {
    try {
      // Validate input
      const validatedData = userUpdateSchema.parse(updateData);

      // Check if user exists
      const existingUser = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!existingUser) {
        return {
          success: false,
          message: 'User not found',
          error: 'User does not exist',
        };
      }

      // Update user
      const user = await prisma.user.update({
        where: { id: userId },
        data: validatedData,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isActive: true,
          lastLogin: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      // Create audit log
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          userEmail: user.email,
          userRole: user.role,
          action: 'UPDATE',
          entityType: 'USER',
          entityId: user.id,
          details: JSON.stringify({ updates: validatedData }), // Convert to string for SQLite
        },
      });

      return {
        success: true,
        message: 'User updated successfully',
        data: user,
      };
    } catch (error) {
      console.error('Error updating user:', error);
      return {
        success: false,
        message: 'Failed to update user',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Logout user
  static async logoutUser(userId: string): Promise<IApiResponse> {
    try {
      // Clear refresh token
      await prisma.user.update({
        where: { id: userId },
        data: {
          refreshToken: null,
          refreshTokenExpiry: null,
        },
      });

      // Create audit log
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true, role: true },
      });

      if (user) {
        await prisma.auditLog.create({
          data: {
            userId,
            userEmail: user.email,
            userRole: user.role,
            action: 'LOGOUT',
            entityType: 'USER',
            entityId: userId,
            details: JSON.stringify({ action: 'User logout' }), // Convert to string for SQLite
          },
        });
      }

      return {
        success: true,
        message: 'Logout successful',
      };
    } catch (error) {
      console.error('Error logging out user:', error);
      return {
        success: false,
        message: 'Logout failed',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Refresh tokens
  static async refreshTokens(userId: string, oldRefreshToken: string): Promise<IApiResponse<{ accessToken: string; refreshToken: string }>> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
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
        return {
          success: false,
          message: 'User not found',
          error: 'User does not exist',
        };
      }

      if (!user.isActive) {
        return {
          success: false,
          message: 'Account disabled',
          error: 'Your account has been disabled',
        };
      }

      // Check if refresh token matches
      if (user.refreshToken !== oldRefreshToken) {
        return {
          success: false,
          message: 'Invalid refresh token',
          error: 'Refresh token does not match',
        };
      }

      // Check if refresh token is expired
      if (user.refreshTokenExpiry && user.refreshTokenExpiry < new Date()) {
        return {
          success: false,
          message: 'Refresh token expired',
          error: 'Please login again',
        };
      }

      // Generate new tokens
      const tokens = generateTokens(user);

      // Update refresh token in database
      await prisma.user.update({
        where: { id: userId },
        data: {
          refreshToken: tokens.refreshToken,
          refreshTokenExpiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        },
      });

      return {
        success: true,
        message: 'Tokens refreshed successfully',
        data: tokens,
      };
    } catch (error) {
      console.error('Error refreshing tokens:', error);
      return {
        success: false,
        message: 'Failed to refresh tokens',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Get all users (admin only)
  static async getAllUsers(page = 1, limit = 20): Promise<IApiResponse<IUserResponse[]>> {
    try {
      const skip = (page - 1) * limit;

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          skip,
          take: limit,
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            isActive: true,
            lastLogin: true,
            createdAt: true,
            updatedAt: true,
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.user.count(),
      ]);

      return {
        success: true,
        message: 'Users retrieved successfully',
        data: users,
        meta: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      console.error('Error getting users:', error);
      return {
        success: false,
        message: 'Failed to retrieve users',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}