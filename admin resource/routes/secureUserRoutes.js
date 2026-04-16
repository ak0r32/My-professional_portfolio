/**
 * Secure User Routes
 * Implements all security features for user management
 */

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const crypto = require('crypto');

// Import security middleware
const { 
  authenticate, 
  login, 
  logout, 
  refreshToken,
  validatePasswordStrength,
  generateEmailVerificationToken,
  generatePasswordResetToken 
} = require('../middleware/authMiddleware');

const { requireAdmin, requireOwnerOrAdmin } = require('../middleware/roleMiddleware');
const { auditMiddleware, logSecurityEvent } = require('../middleware/auditLogger');
const { 
  commonRules, 
  userRules, 
  validateRequest 
} = require('../middleware/inputValidation');

// ============================================
// AUTHENTICATION ROUTES
// ============================================

// Register new user
router.post('/register',
  validateRequest([
    commonRules.username,
    commonRules.email,
    commonRules.password
  ]),
  auditMiddleware('USER_REGISTER'),
  async (req, res) => {
    try {
      const { username, email, password } = req.body;
      
      // Check password strength
      const passwordValidation = validatePasswordStrength(password);
      if (!passwordValidation.isValid) {
        return res.status(400).json({
          success: false,
          errors: passwordValidation.errors
        });
      }

      // Check if user already exists
      const existingUser = await User.findOne({ 
        $or: [{ email }, { username }] 
      });
      
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: 'User with this email or username already exists'
        });
      }

      // Generate email verification token
      const emailVerificationToken = generateEmailVerificationToken();
      const emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

      // Create new user
      const user = new User({
        username,
        email,
        password,
        emailVerificationToken,
        emailVerificationExpires,
        isActive: false // User must verify email first
      });
      
      await user.save();

      // TODO: Send verification email
      // await sendVerificationEmail(email, emailVerificationToken);

      res.status(201).json({
        success: true,
        message: 'Registration successful. Please check your email to verify your account.'
      });
    } catch (error) {
      console.error('Error registering user:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to register user'
      });
    }
  }
);

// Login user
router.post('/login',
  validateRequest([
    commonRules.email,
    body('password').notEmpty().withMessage('Password is required')
  ]),
  login
);

// Logout user
router.post('/logout',
  authenticate,
  logout
);

// Refresh token
router.post('/refresh',
  refreshToken
);

// Verify email
router.get('/verify-email/:token',
  async (req, res) => {
    try {
      const { token } = req.params;
      
      const user = await User.findOne({
        emailVerificationToken: token,
        emailVerificationExpires: { $gt: Date.now() }
      });

      if (!user) {
        return res.status(400).json({
          success: false,
          error: 'Invalid or expired verification token'
        });
      }

      user.isActive = true;
      user.emailVerificationToken = undefined;
      user.emailVerificationExpires = undefined;
      await user.save();

      await logSecurityEvent(req, 'EMAIL_VERIFIED', 'success', {
        userId: user._id,
        email: user.email
      });

      res.json({
        success: true,
        message: 'Email verified successfully. You can now login.'
      });
    } catch (error) {
      console.error('Error verifying email:', error);
      res.status(500).json({
        success: false,
        error: 'Email verification failed'
      });
    }
  }
);

// ============================================
// PASSWORD MANAGEMENT
// ============================================

// Request password reset
router.post('/forgot-password',
  validateRequest([commonRules.email]),
  auditMiddleware('PASSWORD_RESET_REQUEST'),
  async (req, res) => {
    try {
      const { email } = req.body;
      
      const user = await User.findOne({ email });
      
      if (!user) {
        // Don't reveal if user exists
        return res.json({
          success: true,
          message: 'If an account exists with this email, you will receive a password reset link.'
        });
      }

      // Generate password reset token
      const resetToken = generatePasswordResetToken();
      const resetTokenExpires = Date.now() + 60 * 60 * 1000; // 1 hour

      user.passwordResetToken = resetToken;
      user.passwordResetExpires = resetTokenExpires;
      await user.save();

      // TODO: Send password reset email
      // await sendPasswordResetEmail(email, resetToken);

      await logSecurityEvent(req, 'PASSWORD_RESET_REQUESTED', 'success', {
        userId: user._id,
        email: user.email
      });

      res.json({
        success: true,
        message: 'Password reset link sent to your email.'
      });
    } catch (error) {
      console.error('Error requesting password reset:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process password reset request'
      });
    }
  }
);

// Reset password
router.post('/reset-password/:token',
  validateRequest([
    commonRules.password
  ]),
  auditMiddleware('PASSWORD_RESET'),
  async (req, res) => {
    try {
      const { token } = req.params;
      const { password } = req.body;
      
      const user = await User.findOne({
        passwordResetToken: token,
        passwordResetExpires: { $gt: Date.now() }
      });

      if (!user) {
        return res.status(400).json({
          success: false,
          error: 'Invalid or expired reset token'
        });
      }

      // Check password strength
      const passwordValidation = validatePasswordStrength(password);
      if (!passwordValidation.isValid) {
        return res.status(400).json({
          success: false,
          errors: passwordValidation.errors
        });
      }

      // Update password
      user.password = password;
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      user.lastPasswordChange = Date.now();
      await user.save();

      await logSecurityEvent(req, 'PASSWORD_RESET_SUCCESS', 'success', {
        userId: user._id,
        email: user.email
      });

      res.json({
        success: true,
        message: 'Password reset successful. You can now login with your new password.'
      });
    } catch (error) {
      console.error('Error resetting password:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to reset password'
      });
    }
  }
);

// Change password (authenticated)
router.put('/change-password',
  authenticate,
  validateRequest([
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    commonRules.password
  ]),
  auditMiddleware('PASSWORD_CHANGE'),
  async (req, res) => {
    try {
      const { currentPassword, password: newPassword } = req.body;
      
      const user = await User.findById(req.user.id).select('+password');

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      // Verify current password
      const isPasswordValid = await user.comparePassword(currentPassword);
      
      if (!isPasswordValid) {
        await logSecurityEvent(req, 'PASSWORD_CHANGE_FAILED', 'warning', {
          userId: user._id,
          reason: 'Invalid current password'
        });

        return res.status(401).json({
          success: false,
          error: 'Current password is incorrect'
        });
      }

      // Check if new password is same as old password
      const isSamePassword = await user.comparePassword(newPassword);
      if (isSamePassword) {
        return res.status(400).json({
          success: false,
          error: 'New password must be different from current password'
        });
      }

      // Check password strength
      const passwordValidation = validatePasswordStrength(newPassword);
      if (!passwordValidation.isValid) {
        return res.status(400).json({
          success: false,
          errors: passwordValidation.errors
        });
      }

      // Update password
      user.password = newPassword;
      user.lastPasswordChange = Date.now();
      await user.save();

      await logSecurityEvent(req, 'PASSWORD_CHANGE_SUCCESS', 'success', {
        userId: user._id,
        email: user.email
      });

      res.json({
        success: true,
        message: 'Password changed successfully'
      });
    } catch (error) {
      console.error('Error changing password:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to change password'
      });
    }
  }
);

// ============================================
// USER PROFILE ROUTES
// ============================================

// Get current user profile
router.get('/profile',
  authenticate,
  auditMiddleware('PROFILE_ACCESS'),
  async (req, res) => {
    try {
      const user = await User.findById(req.user.id)
        .select('-password -loginAttempts -lockUntil');
      
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch profile'
      });
    }
  }
);

// Update user profile
router.put('/profile',
  authenticate,
  validateRequest([
    userRules.username,
    userRules.profilePicture
  ]),
  auditMiddleware('PROFILE_UPDATE'),
  async (req, res) => {
    try {
      const updates = req.body;
      
      // Whitelist allowed fields
      const allowedUpdates = ['username', 'profilePicture'];
      const filteredUpdates = {};
      
      allowedUpdates.forEach(field => {
        if (field in updates) {
          filteredUpdates[field] = updates[field];
        }
      });

      const user = await User.findByIdAndUpdate(
        req.user.id,
        filteredUpdates,
        { new: true, runValidators: true }
      ).select('-password -loginAttempts -lockUntil');

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }
      
      res.json({
        success: true,
        data: user,
        message: 'Profile updated successfully'
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update profile'
      });
    }
  }
);

// ============================================
// ADMIN USER MANAGEMENT ROUTES
// ============================================

// Get all users (admin only)
router.get('/admin/users',
  authenticate,
  requireAdmin,
  validateRequest([
    commonRules.page,
    commonRules.limit
  ]),
  auditMiddleware('ADMIN_USER_LIST'),
  async (req, res) => {
    try {
      const { page = 1, limit = 50 } = req.query;
      
      const users = await User.find()
        .select('-password -loginAttempts -lockUntil')
        .sort('-createdAt')
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .lean();

      const total = await User.countDocuments();

      res.json({
        success: true,
        data: users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch users'
      });
    }
  }
);

// Get user by ID (admin only)
router.get('/admin/users/:id',
  authenticate,
  requireAdmin,
  validateRequest([commonRules.mongoId]),
  auditMiddleware('ADMIN_USER_VIEW'),
  async (req, res) => {
    try {
      const user = await User.findById(req.params.id)
        .select('-password -loginAttempts -lockUntil')
        .lean();

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      console.error('Error fetching user:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch user'
      });
    }
  }
);

// Update user role (admin only)
router.put('/admin/users/:id/role',
  authenticate,
  requireAdmin,
  validateRequest([
    commonRules.mongoId,
    userRules.role
  ]),
  auditMiddleware('ADMIN_ROLE_CHANGE'),
  async (req, res) => {
    try {
      const { role } = req.body;
      
      const user = await User.findByIdAndUpdate(
        req.params.id,
        { role },
        { new: true, runValidators: true }
      ).select('-password -loginAttempts -lockUntil');

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      await logSecurityEvent(req, 'USER_ROLE_CHANGED', 'success', {
        targetUserId: user._id,
        newRole: role,
        changedBy: req.user.id
      });

      res.json({
        success: true,
        data: user,
        message: 'User role updated successfully'
      });
    } catch (error) {
      console.error('Error updating user role:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update user role'
      });
    }
  }
);

// Toggle user active status (admin only)
router.patch('/admin/users/:id/active',
  authenticate,
  requireAdmin,
  validateRequest([commonRules.mongoId]),
  auditMiddleware('ADMIN_USER_STATUS_CHANGE'),
  async (req, res) => {
    try {
      const user = await User.findById(req.params.id);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      user.isActive = !user.isActive;
      await user.save();

      await logSecurityEvent(req, 'USER_STATUS_CHANGED', 'success', {
        targetUserId: user._id,
        newStatus: user.isActive ? 'active' : 'inactive',
        changedBy: req.user.id
      });

      res.json({
        success: true,
        data: user,
        message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`
      });
    } catch (error) {
      console.error('Error toggling user status:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update user status'
      });
    }
  }
);

// Delete user (admin only)
router.delete('/admin/users/:id',
  authenticate,
  requireAdmin,
  validateRequest([commonRules.mongoId]),
  auditMiddleware('ADMIN_USER_DELETE'),
  async (req, res) => {
    try {
      const user = await User.findById(req.params.id);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      // Don't allow self-deletion
      if (user._id.toString() === req.user.id) {
        return res.status(400).json({
          success: false,
          error: 'Cannot delete your own account'
        });
      }

      await user.deleteOne();

      await logSecurityEvent(req, 'USER_DELETED', 'success', {
        targetUserId: user._id,
        deletedBy: req.user.id
      });

      res.json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete user'
      });
    }
  }
);

module.exports = router;