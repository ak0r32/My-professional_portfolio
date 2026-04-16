// Rate limiting implementation with Redis support
import { SecurityLogger } from './logger'

interface RateLimitResult {
  allowed: boolean
  remaining: number
  limit: number
  resetTime: number
}

interface RateLimitConfig {
  maxRequests: number
  windowMs: number
  keyPrefix: string
}

// In-memory store for rate limiting (use Redis in production)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()
const logger = new SecurityLogger()

// Default configuration
const DEFAULT_CONFIG: RateLimitConfig = {
  maxRequests: 100,
  windowMs: 15 * 60 * 1000, // 15 minutes
  keyPrefix: 'rate_limit:',
}

export async function rateLimit(
  identifier: string,
  path: string,
  config: Partial<RateLimitConfig> = {}
): Promise<RateLimitResult> {
  const mergedConfig = { ...DEFAULT_CONFIG, ...config }
  const key = `${mergedConfig.keyPrefix}${identifier}:${path}`
  const now = Date.now()
  
  // Get current rate limit data
  const current = rateLimitStore.get(key)
  
  if (!current || now >= current.resetTime) {
    // New window or expired window
    rateLimitStore.set(key, {
      count: 1,
      resetTime: now + mergedConfig.windowMs,
    })
    
    return {
      allowed: true,
      remaining: mergedConfig.maxRequests - 1,
      limit: mergedConfig.maxRequests,
      resetTime: now + mergedConfig.windowMs,
    }
  }
  
  // Check if within limits
  if (current.count >= mergedConfig.maxRequests) {
    logger.logSecurityEvent({
      type: 'RATE_LIMIT_EXCEEDED',
      ip: identifier,
      path,
      details: `Rate limit exceeded: ${current.count}/${mergedConfig.maxRequests}`,
      severity: 'MEDIUM',
    })
    
    return {
      allowed: false,
      remaining: 0,
      limit: mergedConfig.maxRequests,
      resetTime: current.resetTime,
    }
  }
  
  // Increment count
  current.count++
  rateLimitStore.set(key, current)
  
  return {
    allowed: true,
    remaining: mergedConfig.maxRequests - current.count,
    limit: mergedConfig.maxRequests,
    resetTime: current.resetTime,
  }
}

// Specialized rate limiters for different endpoints
export const rateLimiters = {
  // Stricter limits for authentication endpoints
  auth: (identifier: string) => rateLimit(identifier, 'auth', {
    maxRequests: 10,
    windowMs: 15 * 60 * 1000, // 15 minutes
    keyPrefix: 'rate_limit_auth:',
  }),
  
  // Stricter limits for contact form
  contact: (identifier: string) => rateLimit(identifier, 'contact', {
    maxRequests: 5,
    windowMs: 60 * 60 * 1000, // 1 hour
    keyPrefix: 'rate_limit_contact:',
  }),
  
  // Stricter limits for file uploads
  upload: (identifier: string) => rateLimit(identifier, 'upload', {
    maxRequests: 3,
    windowMs: 60 * 60 * 1000, // 1 hour
    keyPrefix: 'rate_limit_upload:',
  }),
  
  // Default for API endpoints
  api: (identifier: string, path: string) => rateLimit(identifier, path, {
    maxRequests: 60,
    windowMs: 15 * 60 * 1000, // 15 minutes
    keyPrefix: 'rate_limit_api:',
  }),
}

// Cleanup expired rate limit entries
export function cleanupRateLimitStore() {
  const now = Date.now()
  rateLimitStore.forEach((value, key) => {
    if (now >= value.resetTime) {
      rateLimitStore.delete(key)
    }
  })
}

// Run cleanup every hour
setInterval(cleanupRateLimitStore, 60 * 60 * 1000)