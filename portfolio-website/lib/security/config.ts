// Security configuration and constants
import { z } from 'zod'

// Environment variable validation schema with safe defaults
const envSchema = z.object({
  // JWT Configuration - optional for portfolio site
  JWT_SECRET: z.string().default('portfolio-site-dev-jwt-secret-min-32-chars-for-development'),
  JWT_EXPIRY: z.string().default('24h'),
  
  // Application URLs
  NEXT_PUBLIC_SITE_URL: z.string().default('http://localhost:3000'),
  NEXT_PUBLIC_BACKEND_URL: z.string().default('http://localhost:3000'),
  
  // Security settings
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  SECURITY_LEVEL: z.enum(['low', 'medium', 'high']).default('medium'),
  
  // Rate limiting
  RATE_LIMIT_MAX_REQUESTS: z.string().default('100').transform(Number),
  RATE_LIMIT_WINDOW_MS: z.string().default('900000').transform(Number), // 15 minutes
  
  // Password policy
  PASSWORD_MIN_LENGTH: z.string().default('12').transform(Number),
  PASSWORD_REQUIRE_UPPERCASE: z.string().default('true').transform(val => val === 'true'),
  PASSWORD_REQUIRE_NUMBERS: z.string().default('true').transform(val => val === 'true'),
  PASSWORD_REQUIRE_SPECIAL: z.string().default('true').transform(val => val === 'true'),
  
  // Session management
  SESSION_TIMEOUT: z.string().default('86400000').transform(Number), // 24 hours
  SESSION_CLEANUP_INTERVAL: z.string().default('3600000').transform(Number), // 1 hour
  
  // File upload
  MAX_FILE_SIZE: z.string().default('10485760').transform(Number), // 10MB
  ALLOWED_FILE_TYPES: z.string().default('image/jpeg,image/png,image/gif,application/pdf'),
  
  // Logging
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  ENABLE_SECURITY_LOGGING: z.string().default('true').transform(val => val === 'true'),
})

// Parse environment variables with safe defaults
export const envConfig = envSchema.parse({
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRY: process.env.JWT_EXPIRY,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL,
  NODE_ENV: process.env.NODE_ENV,
  SECURITY_LEVEL: process.env.SECURITY_LEVEL,
  RATE_LIMIT_MAX_REQUESTS: process.env.RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_WINDOW_MS: process.env.RATE_LIMIT_WINDOW_MS,
  PASSWORD_MIN_LENGTH: process.env.PASSWORD_MIN_LENGTH,
  PASSWORD_REQUIRE_UPPERCASE: process.env.PASSWORD_REQUIRE_UPPERCASE,
  PASSWORD_REQUIRE_NUMBERS: process.env.PASSWORD_REQUIRE_NUMBERS,
  PASSWORD_REQUIRE_SPECIAL: process.env.PASSWORD_REQUIRE_SPECIAL,
  SESSION_TIMEOUT: process.env.SESSION_TIMEOUT,
  SESSION_CLEANUP_INTERVAL: process.env.SESSION_CLEANUP_INTERVAL,
  MAX_FILE_SIZE: process.env.MAX_FILE_SIZE,
  ALLOWED_FILE_TYPES: process.env.ALLOWED_FILE_TYPES,
  LOG_LEVEL: process.env.LOG_LEVEL,
  ENABLE_SECURITY_LOGGING: process.env.ENABLE_SECURITY_LOGGING,
})

// Security configuration
export const SECURITY_CONFIG = {
  // Authentication
  auth: {
    jwtSecret: envConfig.JWT_SECRET,
    jwtExpiry: envConfig.JWT_EXPIRY,
    maxFailedAttempts: 5,
    lockoutDuration: 15 * 60 * 1000, // 15 minutes
    passwordPolicy: {
      minLength: envConfig.PASSWORD_MIN_LENGTH,
      requireUppercase: envConfig.PASSWORD_REQUIRE_UPPERCASE,
      requireNumbers: envConfig.PASSWORD_REQUIRE_NUMBERS,
      requireSpecial: envConfig.PASSWORD_REQUIRE_SPECIAL,
    },
  },
  
  // Rate limiting
  rateLimit: {
    maxRequests: envConfig.RATE_LIMIT_MAX_REQUESTS,
    windowMs: envConfig.RATE_LIMIT_WINDOW_MS,
    auth: {
      maxRequests: 10,
      windowMs: 15 * 60 * 1000, // 15 minutes
    },
    contact: {
      maxRequests: 5,
      windowMs: 60 * 60 * 1000, // 1 hour
    },
    upload: {
      maxRequests: 3,
      windowMs: 60 * 60 * 1000, // 1 hour
    },
  },
  
  // Content Security Policy
  csp: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", "data:", "https://images.unsplash.com", "https://github.com"],
    fontSrc: ["'self'"],
    connectSrc: ["'self'", envConfig.NEXT_PUBLIC_BACKEND_URL],
    frameSrc: ["'none'"],
    objectSrc: ["'none'"],
    baseUri: ["'self'"],
    formAction: ["'self'"],
    frameAncestors: ["'none'"],
  },
  
  // Security headers
  headers: {
    hsts: 'max-age=31536000; includeSubDomains; preload',
    xssProtection: '1; mode=block',
    contentTypeOptions: 'nosniff',
    referrerPolicy: 'strict-origin-when-cross-origin',
    permissionsPolicy: 'camera=(), microphone=(), geolocation=()',
  },
  
  // File upload
  fileUpload: {
    maxSize: envConfig.MAX_FILE_SIZE,
    allowedTypes: envConfig.ALLOWED_FILE_TYPES.split(',').map(type => type.trim()),
    scanForMalware: envConfig.SECURITY_LEVEL === 'high',
  },
  
  // Session management
  session: {
    timeout: envConfig.SESSION_TIMEOUT,
    cleanupInterval: envConfig.SESSION_CLEANUP_INTERVAL,
    secure: envConfig.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'strict' as const,
  },
  
  // Logging
  logging: {
    level: envConfig.LOG_LEVEL,
    enableSecurityLogging: envConfig.ENABLE_SECURITY_LOGGING,
    retentionDays: 90,
  },
  
  // Environment-specific settings
  environment: {
    isProduction: envConfig.NODE_ENV === 'production',
    isDevelopment: envConfig.NODE_ENV === 'development',
    securityLevel: envConfig.SECURITY_LEVEL,
  },
}

// Security level-based configurations
export const SECURITY_LEVEL_CONFIG = {
  low: {
    rateLimitMultiplier: 0.5,
    passwordMinLength: 8,
    sessionTimeout: 7 * 24 * 60 * 60 * 1000, // 7 days
    enableAdvancedProtections: false,
  },
  medium: {
    rateLimitMultiplier: 1,
    passwordMinLength: 12,
    sessionTimeout: 24 * 60 * 60 * 1000, // 24 hours
    enableAdvancedProtections: true,
  },
  high: {
    rateLimitMultiplier: 2,
    passwordMinLength: 16,
    sessionTimeout: 4 * 60 * 60 * 1000, // 4 hours
    enableAdvancedProtections: true,
    require2FA: true,
  },
}

// Get security level configuration
export function getSecurityLevelConfig() {
  return SECURITY_LEVEL_CONFIG[envConfig.SECURITY_LEVEL]
}

// Validation functions
export function validateEnvironment(): void {
  // Check for weak JWT secret in production
  if (envConfig.NODE_ENV === 'production' && envConfig.JWT_SECRET.length < 32) {
    console.warn('Warning: JWT_SECRET is less than 32 characters in production')
  }
  
  // Check for default values in production
  if (envConfig.NODE_ENV === 'production') {
    const defaults = [
      { key: 'JWT_SECRET', value: envConfig.JWT_SECRET, default: 'portfolio-site-dev-jwt-secret-min-32-chars-for-development' },
    ]
    
    for (const { key, value, default: defaultValue } of defaults) {
      if (value === defaultValue) {
        console.warn(`Warning: ${key} is using default value in production. For better security, set a custom value.`)
      }
    }
  }
}

// Initialize security configuration
export function initializeSecurity() {
  validateEnvironment()
  
  console.log(`Security configuration initialized:
    Environment: ${envConfig.NODE_ENV}
    Security Level: ${envConfig.SECURITY_LEVEL}
    JWT Expiry: ${envConfig.JWT_EXPIRY}
    Rate Limit: ${envConfig.RATE_LIMIT_MAX_REQUESTS} requests per ${envConfig.RATE_LIMIT_WINDOW_MS / 60000} minutes
    Password Policy: ${envConfig.PASSWORD_MIN_LENGTH} chars, uppercase: ${envConfig.PASSWORD_REQUIRE_UPPERCASE}, numbers: ${envConfig.PASSWORD_REQUIRE_NUMBERS}, special: ${envConfig.PASSWORD_REQUIRE_SPECIAL}
  `)
  
  return SECURITY_CONFIG
}

// Export default configuration
export default SECURITY_CONFIG