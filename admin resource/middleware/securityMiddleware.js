/**
 * Advanced Security Middleware
 * Implements multiple layers of security protection
 */

const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');

/**
 * Rate Limiter Configurations
 */

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for health checks
    return req.path === '/' || req.path === '/health';
  }
});

// Strict rate limiter for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.AUTH_RATE_LIMIT_MAX) || 5,
  message: {
    success: false,
    error: 'Too many authentication attempts. Please try again after 15 minutes.'
  },
  skipSuccessfulRequests: false,
  skipFailedRequests: false
});

// Rate limiter for file uploads
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.UPLOAD_RATE_LIMIT_MAX) || 10,
  message: {
    success: false,
    error: 'Too many upload attempts. Please try again later.'
  }
});

// Rate limiter for password reset
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,
  message: {
    success: false,
    error: 'Too many password reset attempts. Please try again after 1 hour.'
  }
});

/**
 * Input Sanitization Middleware
 */
const sanitizeInput = () => {
  return [
    // Prevent NoSQL injection
    mongoSanitize({
      replaceWith: '_',
      onSanitize: ({ req, key }) => {
        console.warn(`[SECURITY] NoSQL injection attempt detected in ${key}`, {
          ip: req.ip,
          path: req.path,
          timestamp: new Date().toISOString()
        });
      }
    }),
    
    // Prevent XSS attacks
    xss(),
    
    // Prevent HTTP Parameter Pollution
    hpp({
      whitelist: ['type', 'category', 'tag', 'search', 'page', 'limit', 'sort']
    })
  ];
};

/**
 * Request Validation Middleware
 */
const validateRequest = (req, res, next) => {
  try {
    // Check for suspicious patterns in URL
    const suspiciousPatterns = [
      /\.\./g,           // Path traversal
      /<script>/gi,      // XSS attempts
      /javascript:/gi,   // JavaScript protocol
      /on\w+=/gi,        // Event handlers
      /eval\(/gi,        // Eval attempts
      /union.*select/gi, // SQL injection
      /drop.*table/gi    // SQL injection
    ];

    const fullUrl = req.originalUrl || req.url;
    
    for (const pattern of suspiciousPatterns) {
      if (pattern.test(fullUrl)) {
        console.error('[SECURITY] Suspicious request detected:', {
          ip: req.ip,
          url: fullUrl,
          pattern: pattern.toString(),
          timestamp: new Date().toISOString()
        });
        
        return res.status(400).json({
          success: false,
          error: 'Invalid request'
        });
      }
    }

    // Validate content-type for POST/PUT requests
    if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
      const contentType = req.get('content-type');
      
      if (!contentType) {
        return res.status(400).json({
          success: false,
          error: 'Content-Type header is required'
        });
      }

      // Allow only specific content types
      const allowedTypes = [
        'application/json',
        'multipart/form-data',
        'application/x-www-form-urlencoded'
      ];

      const isAllowed = allowedTypes.some(type => contentType.includes(type));
      
      if (!isAllowed) {
        return res.status(415).json({
          success: false,
          error: 'Unsupported content type'
        });
      }
    }

    next();
  } catch (error) {
    console.error('Request validation error:', error);
    res.status(500).json({
      success: false,
      error: 'Request validation failed'
    });
  }
};

/**
 * Security Headers Middleware
 */
const securityHeaders = (req, res, next) => {
  // Remove sensitive headers
  res.removeHeader('X-Powered-By');
  
  // Add security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  
  next();
};

/**
 * IP Whitelist/Blacklist Middleware
 */
const ipFilter = (req, res, next) => {
  const clientIp = req.ip || req.connection.remoteAddress;
  
  // Blacklist check (add IPs to block)
  const blacklist = process.env.IP_BLACKLIST?.split(',') || [];
  
  if (blacklist.includes(clientIp)) {
    console.warn('[SECURITY] Blocked IP attempt:', clientIp);
    return res.status(403).json({
      success: false,
      error: 'Access denied'
    });
  }

  // Whitelist check for admin routes (optional)
  if (req.path.startsWith('/api/admin')) {
    const whitelist = process.env.ADMIN_IP_WHITELIST?.split(',') || [];
    
    if (whitelist.length > 0 && !whitelist.includes(clientIp)) {
      console.warn('[SECURITY] Unauthorized admin access attempt:', clientIp);
      return res.status(403).json({
        success: false,
        error: 'Admin access denied from this IP'
      });
    }
  }

  next();
};

/**
 * Request Size Limiter
 */
const requestSizeLimiter = (req, res, next) => {
  const contentLength = parseInt(req.get('content-length') || 0);
  const maxSize = parseInt(process.env.MAX_REQUEST_SIZE) || 10 * 1024 * 1024; // 10MB

  if (contentLength > maxSize) {
    return res.status(413).json({
      success: false,
      error: 'Request entity too large'
    });
  }

  next();
};

module.exports = {
  apiLimiter,
  authLimiter,
  uploadLimiter,
  passwordResetLimiter,
  sanitizeInput,
  validateRequest,
  securityHeaders,
  ipFilter,
  requestSizeLimiter
};
