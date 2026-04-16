/**
 * Advanced Input Validation Middleware
 * Protects against SQL injection, XSS, NoSQL injection, and other attacks
 */

const { body, param, query, validationResult } = require('express-validator');
const { logSecurityEvent } = require('./auditLogger');

/**
 * Common validation rules
 */
const commonRules = {
  email: body('email')
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail()
    .escape(),
  
  username: body('username')
    .notEmpty().withMessage('Username is required')
    .isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters')
    .matches(/^[a-zA-Z0-9_-]+$/).withMessage('Username can only contain letters, numbers, underscore, and hyphen')
    .trim()
    .escape(),
  
  password: body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain uppercase, lowercase, number, and special character (@$!%*?&)')
    .escape(),
  
  title: body('title')
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters')
    .trim()
    .escape(),
  
  description: body('description')
    .notEmpty().withMessage('Description is required')
    .isLength({ min: 10, max: 1000 }).withMessage('Description must be 10-1000 characters')
    .trim()
    .escape(),
  
  mongoId: param('id')
    .isMongoId().withMessage('Invalid ID format')
    .escape(),
  
  url: body('url')
    .optional()
    .isURL().withMessage('Invalid URL')
    .trim()
    .escape(),
  
  page: query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer')
    .toInt(),
  
  limit: query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
    .toInt()
};

/**
 * Resource validation rules
 */
const resourceRules = {
  type: body('type')
    .notEmpty().withMessage('Resource type is required')
    .isIn(['pdf', 'cheatsheet', 'note', 'video', 'link', 'tool', 'other'])
    .escape(),
  
  category: body('category')
    .notEmpty().withMessage('Category is required')
    .isMongoId().withMessage('Valid category ID is required')
    .escape(),
  
  tags: body('tags')
    .optional()
    .custom(value => {
      try {
        const tags = JSON.parse(value);
        return Array.isArray(tags) && tags.every(tag => typeof tag === 'string');
      } catch {
        return false;
      }
    })
    .withMessage('Tags must be a valid JSON array of strings')
};

/**
 * User validation rules
 */
const userRules = {
  role: body('role')
    .optional()
    .isIn(['admin', 'user', 'viewer'])
    .escape(),
  
  profilePicture: body('profilePicture')
    .optional()
    .isURL().withMessage('Invalid profile picture URL')
    .trim()
    .escape()
};

/**
 * File validation rules
 */
const fileRules = {
  file: body('file')
    .custom((value, { req }) => {
      if (!req.file) {
        throw new Error('File is required');
      }
      return true;
    })
};

/**
 * Sanitize input data
 */
const sanitizeInput = (data) => {
  const sanitized = {};
  
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string') {
      // Remove HTML tags
      sanitized[key] = value.replace(/<[^>]*>/g, '');
      
      // Remove script tags and event handlers
      sanitized[key] = sanitized[key]
        .replace(/javascript:/gi, '')
        .replace(/on\w+=/gi, '')
        .replace(/eval\(/gi, '');
      
      // Trim whitespace
      sanitized[key] = sanitized[key].trim();
    } else {
      sanitized[key] = value;
    }
  }
  
  return sanitized;
};

/**
 * Validate request middleware
 */
const validateRequest = (rules) => {
  return async (req, res, next) => {
    try {
      // Apply validation rules
      await Promise.all(rules.map(rule => rule.run(req)));
      
      const errors = validationResult(req);
      
      if (!errors.isEmpty()) {
        // Log validation errors
        await logSecurityEvent(req, 'INPUT_VALIDATION_FAILED', 'warning', {
          errors: errors.array(),
          path: req.path,
          method: req.method
        });
        
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }
      
      // Sanitize request body
      if (req.body) {
        req.body = sanitizeInput(req.body);
      }
      
      // Sanitize query parameters
      if (req.query) {
        req.query = sanitizeInput(req.query);
      }
      
      // Sanitize URL parameters
      if (req.params) {
        req.params = sanitizeInput(req.params);
      }
      
      next();
    } catch (error) {
      console.error('Validation error:', error);
      res.status(500).json({
        success: false,
        error: 'Validation failed'
      });
    }
  };
};

/**
 * Check for SQL injection patterns
 */
const checkSQLInjection = (req, res, next) => {
  const suspiciousPatterns = [
    /union.*select/gi,
    /select.*from/gi,
    /insert.*into/gi,
    /update.*set/gi,
    /delete.*from/gi,
    /drop.*table/gi,
    /create.*table/gi,
    /alter.*table/gi,
    /exec\(/gi,
    /xp_cmdshell/gi,
    /--/g,
    /\/\*/g,
    /\*\//g
  ];
  
  const checkValue = (value) => {
    if (typeof value === 'string') {
      for (const pattern of suspiciousPatterns) {
        if (pattern.test(value)) {
          return true;
        }
      }
    }
    return false;
  };
  
  // Check request body
  if (req.body) {
    for (const [key, value] of Object.entries(req.body)) {
      if (checkValue(value)) {
        logSecurityEvent(req, 'SQL_INJECTION_ATTEMPT', 'warning', {
          field: key,
          value: value.substring(0, 50) + '...'
        });
        
        return res.status(400).json({
          success: false,
          error: 'Invalid input detected'
        });
      }
    }
  }
  
  // Check query parameters
  if (req.query) {
    for (const [key, value] of Object.entries(req.query)) {
      if (checkValue(value)) {
        logSecurityEvent(req, 'SQL_INJECTION_ATTEMPT', 'warning', {
          field: key,
          value: value.substring(0, 50) + '...'
        });
        
        return res.status(400).json({
          success: false,
          error: 'Invalid input detected'
        });
      }
    }
  }
  
  // Check URL parameters
  if (req.params) {
    for (const [key, value] of Object.entries(req.params)) {
      if (checkValue(value)) {
        logSecurityEvent(req, 'SQL_INJECTION_ATTEMPT', 'warning', {
          field: key,
          value: value.substring(0, 50) + '...'
        });
        
        return res.status(400).json({
          success: false,
          error: 'Invalid input detected'
        });
      }
    }
  }
  
  next();
};

/**
 * Check for XSS patterns
 */
const checkXSS = (req, res, next) => {
  const xssPatterns = [
    /<script>/gi,
    /<\/script>/gi,
    /javascript:/gi,
    /on\w+=/gi,
    /data:/gi,
    /vbscript:/gi,
    /expression\(/gi,
    /url\(/gi
  ];
  
  const checkValue = (value) => {
    if (typeof value === 'string') {
      for (const pattern of xssPatterns) {
        if (pattern.test(value)) {
          return true;
        }
      }
    }
    return false;
  };
  
  // Check request body
  if (req.body) {
    for (const [key, value] of Object.entries(req.body)) {
      if (checkValue(value)) {
        logSecurityEvent(req, 'XSS_ATTEMPT', 'warning', {
          field: key,
          value: value.substring(0, 50) + '...'
        });
        
        return res.status(400).json({
          success: false,
          error: 'Invalid input detected'
        });
      }
    }
  }
  
  next();
};

/**
 * Check for NoSQL injection patterns
 */
const checkNoSQLInjection = (req, res, next) => {
  const nosqlPatterns = [
    /\$where/gi,
    /\$ne/gi,
    /\$gt/gi,
    /\$lt/gi,
    /\$gte/gi,
    /\$lte/gi,
    /\$in/gi,
    /\$nin/gi,
    /\$exists/gi,
    /\$regex/gi,
    /\$text/gi,
    /\$search/gi,
    /\$or/gi,
    /\$and/gi,
    /\$not/gi,
    /\$nor/gi
  ];
  
  const checkValue = (value) => {
    if (typeof value === 'string') {
      for (const pattern of nosqlPatterns) {
        if (pattern.test(value)) {
          return true;
        }
      }
    }
    return false;
  };
  
  // Check request body
  if (req.body) {
    for (const [key, value] of Object.entries(req.body)) {
      if (checkValue(value)) {
        logSecurityEvent(req, 'NOSQL_INJECTION_ATTEMPT', 'warning', {
          field: key,
          value: value.substring(0, 50) + '...'
        });
        
        return res.status(400).json({
          success: false,
          error: 'Invalid input detected'
        });
      }
    }
  }
  
  next();
};

/**
 * Validate file upload
 */
const validateFileUpload = (req, res, next) => {
  if (!req.file) {
    return next();
  }
  
  const allowedMimeTypes = [
    'application/pdf',
    'video/mp4',
    'image/jpeg',
    'image/png',
    'image/gif'
  ];
  
  if (!allowedMimeTypes.includes(req.file.mimetype)) {
    return res.status(400).json({
      success: false,
      error: `File type not allowed: ${req.file.mimetype}`
    });
  }
  
  next();
};

module.exports = {
  commonRules,
  resourceRules,
  userRules,
  fileRules,
  validateRequest,
  sanitizeInput,
  checkSQLInjection,
  checkXSS,
  checkNoSQLInjection,
  validateFileUpload
};