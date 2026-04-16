import { NextRequest, NextResponse } from 'next/server'
import { rateLimit } from './rate-limiter'
import { SecurityLogger } from './logger'
import { validateRequest } from './request-validator'

// Security configuration
const SECURITY_CONFIG = {
  // Content Security Policy
  csp: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'"],
    styleSrc: ["'self'"],
    imgSrc: ["'self'", "data:", "https://images.unsplash.com", "https://github.com"],
    fontSrc: ["'self'"],
    connectSrc: ["'self'", process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5007'],
    frameSrc: ["'none'"],
    objectSrc: ["'none'"],
    baseUri: ["'self'"],
    formAction: ["'self'"],
    frameAncestors: ["'none'"],
  },
  
  // Rate limiting
  rateLimit: {
    maxRequests: 100,
    windowMs: 15 * 60 * 1000, // 15 minutes
  },
  
  // Security headers
  headers: {
    hsts: 'max-age=31536000; includeSubDomains; preload',
    xssProtection: '1; mode=block',
    contentTypeOptions: 'nosniff',
    referrerPolicy: 'strict-origin-when-cross-origin',
    permissionsPolicy: 'camera=(), microphone=(), geolocation=()',
  }
}

export async function middleware(request: NextRequest) {
  const startTime = Date.now()
  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
  const userAgent = request.headers.get('user-agent') || 'unknown'
  const path = request.nextUrl.pathname
  
  // Initialize security logger
  const logger = new SecurityLogger()
  
  // Log request
  logger.logRequest({
    ip,
    userAgent,
    method: request.method,
    path,
    timestamp: new Date().toISOString(),
  })
  
  // 1. Rate limiting
  const rateLimitResult = await rateLimit(ip, path)
  if (!rateLimitResult.allowed) {
    logger.logSecurityEvent({
      type: 'RATE_LIMIT_EXCEEDED',
      ip,
      path,
      details: `Rate limit exceeded: ${rateLimitResult.remaining}/${rateLimitResult.limit}`,
      severity: 'MEDIUM',
    })
    
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429, headers: getSecurityHeaders() }
    )
  }
  
  // 2. Request validation
  const validationResult = await validateRequest(request)
  if (!validationResult.valid) {
    logger.logSecurityEvent({
      type: 'INVALID_REQUEST',
      ip,
      path,
      details: validationResult.errors.join(', '),
      severity: 'HIGH',
    })
    
    return NextResponse.json(
      { error: 'Invalid request detected.' },
      { status: 400, headers: getSecurityHeaders() }
    )
  }
  
  // 3. Bot detection
  if (isSuspiciousBot(userAgent)) {
    logger.logSecurityEvent({
      type: 'SUSPICIOUS_BOT_DETECTED',
      ip,
      path,
      details: `Suspicious user agent: ${userAgent}`,
      severity: 'MEDIUM',
    })
    
    // Add additional verification for suspicious bots
    request.headers.set('x-bot-verified', 'false')
  }
  
  // 4. Create response with security headers
  const response = NextResponse.next()
  
  // Add security headers
  const securityHeaders = getSecurityHeaders()
  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value)
  })
  
  // 5. Log successful request
  const duration = Date.now() - startTime
  logger.logRequestComplete({
    ip,
    userAgent,
    method: request.method,
    path,
    status: 200,
    duration,
    timestamp: new Date().toISOString(),
  })
  
  return response
}

// Generate security headers
function getSecurityHeaders() {
  const cspDirectives = Object.entries(SECURITY_CONFIG.csp)
    .map(([directive, sources]) => `${directive} ${sources.join(' ')}`)
    .join('; ')
  
  return {
    'Content-Security-Policy': cspDirectives,
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': SECURITY_CONFIG.headers.contentTypeOptions,
    'X-XSS-Protection': SECURITY_CONFIG.headers.xssProtection,
    'Strict-Transport-Security': SECURITY_CONFIG.headers.hsts,
    'Referrer-Policy': SECURITY_CONFIG.headers.referrerPolicy,
    'Permissions-Policy': SECURITY_CONFIG.headers.permissionsPolicy,
    'X-RateLimit-Limit': SECURITY_CONFIG.rateLimit.maxRequests.toString(),
    'X-RateLimit-Remaining': '100', // Will be updated per request
    'X-RateLimit-Reset': (Date.now() + SECURITY_CONFIG.rateLimit.windowMs).toString(),
  }
}

// Basic bot detection
function isSuspiciousBot(userAgent: string): boolean {
  const suspiciousPatterns = [
    /bot/i,
    /crawler/i,
    /spider/i,
    /scraper/i,
    /curl/i,
    /wget/i,
    /python/i,
    /java/i,
    /php/i,
    /ruby/i,
    /perl/i,
    /headless/i,
    /selenium/i,
    /puppeteer/i,
  ]
  
  // Common legitimate bots
  const legitimateBots = [
    'googlebot',
    'bingbot',
    'slurp',
    'duckduckbot',
    'baiduspider',
    'yandexbot',
    'facebookexternalhit',
    'twitterbot',
    'linkedinbot',
  ]
  
  const isBot = suspiciousPatterns.some(pattern => pattern.test(userAgent))
  const isLegitimate = legitimateBots.some(bot => userAgent.toLowerCase().includes(bot))
  
  return isBot && !isLegitimate
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
}