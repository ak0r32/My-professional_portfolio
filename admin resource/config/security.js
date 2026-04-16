/**
 * Security Configuration
 * Centralized security configuration for the application
 */

const securityConfig = {
  // JWT Configuration
  jwt: {
    accessTokenExpiry: process.env.JWT_EXPIRE || '15m',
    refreshTokenExpiry: process.env.JWT_REFRESH_EXPIRE || '7d',
    algorithm: 'HS256'
  },

  // Password Policy
  passwordPolicy: {
    minLength: parseInt(process.env.PASSWORD_MIN_LENGTH) || 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    maxAgeDays: 90, // Password expiration in days
    historySize: 5, // Remember last 5 passwords
    maxFailedAttempts: 5,
    lockoutDuration: 30, // minutes
    lockoutThreshold: 5, // 5 failed attempts
    lockoutWindow: 15, // minutes
    lockoutDuration: 30 // minutes
  },

  // Rate Limiting
  rateLimits: {
    auth: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 5, // 5 attempts per window
      message: 'Too many login attempts, please try again later'
    },
    upload: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 10, // 10 uploads per 15 minutes
      message: 'Too many upload attempts'
    },
    api: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // 100 requests per 15 minutes
      message: 'Too many requests from this IP'
    }
  },

  // CORS Configuration
  cors: {
    origin: process.env.ALLOWED_ORIGINS ? 
      process.env.ALLOWED_ORIGINS.split(',') : 
      ['http://localhost:3000', 'http://localhost:5000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['Authorization'],
    maxAge: 86400 // 24 hours
  },

  // File Upload Security
  fileUpload: {
    maxSize: parseInt(process.env.MAX_FILE_SIZE) || 50 * 1024 * 1024, // 50MB
    allowedTypes: [
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/pdf',
      'video/mp4',
      'text/plain'
    ],
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.gif', '.pdf', '.mp4', '.txt'],
    scanForMalware: true,
    maxFilesPerRequest: 5
  },

  // Session Security
  session: {
    name: 'sessionId',
    secret: process.env.SESSION_SECRET || 'your-session-secret-change-this',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      secure: process.env.NODE_ENV === 'production',
      domain: process.env.COOKIE_DOMAIN || 'localhost'
    }
  },

  // Security Headers
  headers: {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'X-XSS-Protection': '1; mode=block',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'X-Permitted-Cross-Domain-Policies': 'none',
    'X-Download-Options': 'noopen',
    'X-Content-Type-Options': 'nosniff'
  },

  // Audit Logging
  auditLogging: {
    enabled: true,
    logLevel: process.env.LOG_LEVEL || 'info',
    retentionDays: 90,
    sensitiveFields: ['password', 'token', 'secret', 'key', 'authorization']
  },

  // Input Validation
  inputValidation: {
    maxStringLength: 1000,
    maxArraySize: 100,
    maxObjectDepth: 10,
    maxNestingLevel: 5
  },

  // Rate Limiting Configuration
  rateLimiting: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100,
    skipSuccessfulRequests: false,
    skipFailedRequests: false,
    message: 'Too many requests from this IP, please try again later.'
  },

  // CSRF Protection
  csrf: {
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    },
    ignoreMethods: ['GET', 'HEAD', 'OPTIONS']
  },

  // Content Security Policy
  csp: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      connectSrc: ["'self'"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"]
    }
  },

  // Password Hashing
  passwordHashing: {
    saltRounds: 12,
    algorithm: 'bcrypt',
    minPasswordLength: 8,
    requireSpecialChar: true,
    requireNumber: true,
    requireUppercase: true,
    requireLowercase: true
  },

  // JWT Configuration
  jwtConfig: {
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRE || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRE || '7d',
    issuer: 'cybersecurity-platform',
    audience: 'cybersecurity-platform-users'
  },

  // Security Headers
  securityHeaders: {
    hsts: {
      maxAge: 31536000, // 1 year
      includeSubDomains: true,
      preload: true
    },
    expectCt: {
      maxAge: 86400,
      enforce: true
    },
    referrerPolicy: 'strict-origin-when-cross-origin',
    featurePolicy: {
      'camera': "'none'",
      'geolocation': "'none'",
      'microphone': "'none'",
      'camera': "'none'",
      'payment': "'none'"
    }
  },

  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: {
      maxSize: '10m',
      maxFiles: '14d',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true
    },
    auditLog: {
      enabled: true,
      retentionDays: 90,
      logAllRequests: true
    }
  },

  // Monitoring & Alerting
  monitoring: {
    enabled: true,
    alertThresholds: {
      failedLogins: 5,
      suspiciousActivity: 10,
      rateLimitExceeded: 50
    },
    alertChannels: ['email', 'slack', 'pagerduty']
  },

  // Database Security
  database: {
    connectionLimit: 10,
    connectionTimeout: 10000,
    queryTimeout: 30000,
    maxConnections: 100,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000
  },

  // File Upload Security
  uploadSecurity: {
    maxFileSize: 50 * 1024 * 1024, // 50MB
    allowedMimeTypes: [
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/pdf',
      'video/mp4',
      'text/plain'
    ],
    scanForMalware: true,
    virusScan: true,
    maxFilesPerRequest: 5,
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.gif', '.pdf', '.mp4', '.txt']
  },

  // Session Security
  sessionSecurity: {
    regenerateSession: true,
    regenerateAfter: 3600, // 1 hour
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    rolling: true,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  },

  // API Security
  apiSecurity: {
    version: '1.0.0',
    requireApiKey: true,
    rateLimitPerMinute: 100,
    maxRequestBody: '10mb',
    timeout: 30000, // 30 seconds
    maxRedirects: 5
  },

  // CORS Configuration
  corsConfig: {
    origin: process.env.ALLOWED_ORIGINS ? 
      process.env.ALLOWED_ORIGINS.split(',') : 
      ['http://localhost:3000', 'http://localhost:5000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['X-Total-Count', 'X-Total-Pages'],
    maxAge: 86400 // 24 hours
  }
};

// Export configuration
module.exports = securityConfig;