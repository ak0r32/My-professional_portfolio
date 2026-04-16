const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Resource = require('../models/Resource');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const authMiddleware = require('../middleware/authMiddleware');

// Password validation rules
const passwordRules = body('password')
  .notEmpty().withMessage('Password is required')
  .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
  .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
  .withMessage('Password must contain uppercase, lowercase, number, and special character (@$!%*?&)');

// Register new user
router.post('/register', 
  [
    body('username')
      .notEmpty().withMessage('Username is required')
      .isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters')
      .matches(/^[a-zA-Z0-9_-]+$/).withMessage('Username can only contain letters, numbers, underscore, and hyphen'),
    body('email')
      .notEmpty().withMessage('Email is required')
      .isEmail().withMessage('Valid email is required')
      .normalizeEmail(),
    passwordRules
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }
      
      const { username, email, password } = req.body;
      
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
      
      // Create new user
      const user = new User({
        username,
        email,
        password
      });
      
      await user.save();
      
      // Generate JWT token with expiration
      const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { 
          expiresIn: process.env.JWT_EXPIRE || '7d',
          algorithm: 'HS256'
        }
      );
      
      res.status(201).json({
        success: true,
        data: {
          user: user.toJSON(),
          token
        },
        message: 'User registered successfully'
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

// Login user with brute force protection
router.post('/login',
  [
    body('email').notEmpty().withMessage('Email is required').isEmail(),
    body('password').notEmpty().withMessage('Password is required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }
      
      const { email, password } = req.body;
      
      // Find user and include password field
      const user = await User.findOne({ email }).select('+password');
      
      if (!user) {
        // Don't reveal if user exists (security best practice)
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials'
        });
      }

      // Check if account is locked
      if (user.isLocked()) {
        return res.status(429).json({
          success: false,
          error: 'Account is temporarily locked due to too many failed login attempts. Try again later.'
        });
      }

      // Check if account is active
      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          error: 'Account is inactive'
        });
      }
      
      // Check password
      const isPasswordValid = await user.comparePassword(password);
      
      if (!isPasswordValid) {
        // Increment login attempts
        await user.incLoginAttempts();
        
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials'
        });
      }

      // Reset login attempts on successful login
      await user.resetLoginAttempts();
      
      // Update last login
      user.lastLogin = Date.now();
      await user.save();
      
      // Generate JWT token
      const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { 
          expiresIn: process.env.JWT_EXPIRE || '7d',
          algorithm: 'HS256'
        }
      );
      
      res.json({
        success: true,
        data: {
          user: user.toJSON(),
          token
        },
        message: 'Login successful'
      });
    } catch (error) {
      console.error('Error logging in:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to login' 
      });
    }
  }
);

// Get current user profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }

    if (!user.isActive) {
      return res.status(403).json({ 
        success: false, 
        error: 'Account is inactive' 
      });
    }
    
    res.json({
      success: true,
      data: user.toJSON()
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch profile' 
    });
  }
});

// Update user profile
router.put('/profile', authMiddleware, async (req, res) => {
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
    
    // Don't allow role updates unless admin
    if (updates.role && req.user.role !== 'admin') {
      delete filteredUpdates.role;
    }
    
    // Don't allow password updates through this route
    if (updates.password) {
      delete filteredUpdates.password;
    }

    // Don't allow email updates through this route
    if (updates.email) {
      delete filteredUpdates.email;
    }
    
    const user = await User.findByIdAndUpdate(
      req.user.id,
      filteredUpdates,
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        error: 'User not found' 
      });
    }
    
    res.json({
      success: true,
      data: user.toJSON(),
      message: 'Profile updated successfully'
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to update profile' 
    });
  }
});

// Change password
router.put('/change-password', authMiddleware,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    passwordRules
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }
      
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
        return res.status(401).json({
          success: false,
          error: 'Current password is incorrect'
        });
      }

      // Check if new password is same as old password
      const isSamePassword = await bcrypt.compare(newPassword, user.password);
      if (isSamePassword) {
        return res.status(400).json({
          success: false,
          error: 'New password must be different from current password'
        });
      }
      
      // Update password
      user.password = newPassword;
      await user.save();
      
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

// Get user's resources
router.get('/:id/resources', async (req, res) => {
  try {
    // Validate user ID format
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid user ID' 
      });
    }

    const resources = await Resource.find({ 
      author: req.params.id,
      isPublished: true 
    })
      .populate('category', 'name icon color')
      .sort('-createdAt')
      .limit(100); // Limit results
    
    res.json({
      success: true,
      data: resources
    });
  } catch (error) {
    console.error('Error fetching user resources:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch user resources' 
    });
  }
});

module.exports = router;