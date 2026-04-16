// Request validation and sanitization
import { NextRequest } from 'next/server'
import { SecurityLogger } from './logger'

interface ValidationResult {
  valid: boolean
  errors: string[]
  sanitizedData?: Record<string, any>
}

const logger = new SecurityLogger()

// Common attack patterns to detect
const MALICIOUS_PATTERNS = {
  sqlInjection: [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|EXEC|ALTER|CREATE|TRUNCATE)\b)/i,
    /(\b(OR|AND)\s+['"\d])/i,
    /(--|\/\*|\*\/|;)/,
  ],
  xss: [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/i,
    /on\w+\s*=/i,
    /data:/i,
    /vbscript:/i,
  ],
  pathTraversal: [
    /\.\.\//g,
    /\.\.\\/g,
    /\/etc\/passwd/i,
    /\/winnt\/system32/i,
  ],
  commandInjection: [
    /(\|\||&&|;|`|\$\(|\n)/,
    /(\b(cmd|bash|sh|powershell|python|perl|ruby)\b)/i,
  ],
}

export async function validateRequest(request: NextRequest): Promise<ValidationResult> {
  const errors: string[] = []
  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
  const path = request.nextUrl.pathname
  
  // 1. Validate request method
  const validMethods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']
  if (!validMethods.includes(request.method)) {
    errors.push(`Invalid HTTP method: ${request.method}`)
  }
  
  // 2. Validate content type for POST/PUT/PATCH
  if (['POST', 'PUT', 'PATCH'].includes(request.method)) {
    const contentType = request.headers.get('content-type')
    if (!contentType || !contentType.includes('application/json')) {
      errors.push('Invalid content type. Expected application/json')
    }
  }
  
  // 3. Validate request size
  const contentLength = request.headers.get('content-length')
  if (contentLength) {
    const size = parseInt(contentLength, 10)
    if (size > 10 * 1024 * 1024) { // 10MB max
      errors.push('Request body too large')
    }
  }
  
  // 4. Validate URL parameters
  const url = request.nextUrl
  const searchParams = Array.from(url.searchParams.entries())
  
  for (const [key, value] of searchParams) {
    const paramErrors = validateParameter(key, value)
    if (paramErrors.length > 0) {
      errors.push(...paramErrors.map(e => `Query param ${key}: ${e}`))
    }
  }
  
  // 5. Validate request body for POST/PUT/PATCH
  if (['POST', 'PUT', 'PATCH'].includes(request.method)) {
    try {
      const body = await request.clone().json().catch(() => ({}))
      const bodyErrors = validateObject(body)
      if (bodyErrors.length > 0) {
        errors.push(...bodyErrors.map(e => `Request body: ${e}`))
      }
    } catch (error) {
      errors.push('Invalid JSON in request body')
    }
  }
  
  // 6. Validate headers
  const headers = Object.fromEntries(request.headers.entries())
  const headerErrors = validateHeaders(headers)
  if (headerErrors.length > 0) {
    errors.push(...headerErrors)
  }
  
  // 7. Check for malicious patterns in the entire request
  const requestString = JSON.stringify({
    url: url.toString(),
    method: request.method,
    headers: headers,
  })
  
  const maliciousPatternErrors = checkForMaliciousPatterns(requestString)
  if (maliciousPatternErrors.length > 0) {
    errors.push(...maliciousPatternErrors)
    
    // Log security event for malicious patterns
    logger.logSecurityEvent({
      type: 'MALICIOUS_PATTERN_DETECTED',
      ip,
      path,
      details: `Detected patterns: ${maliciousPatternErrors.join(', ')}`,
      severity: 'HIGH',
    })
  }
  
  // If there are errors, return validation failed
  if (errors.length > 0) {
    return { valid: false, errors }
  }
  
  // Sanitize data if validation passed
  const sanitizedData = await sanitizeRequestData(request)
  
  return {
    valid: true,
    errors: [],
    sanitizedData,
  }
}

// Validate individual parameter
function validateParameter(key: string, value: string): string[] {
  const errors: string[] = []
  
  // Check for malicious patterns
  for (const [patternType, patterns] of Object.entries(MALICIOUS_PATTERNS)) {
    for (const pattern of patterns) {
      if (pattern.test(key) || pattern.test(value)) {
        errors.push(`Potential ${patternType} detected`)
        break
      }
    }
  }
  
  // Validate length
  if (value.length > 1000) {
    errors.push('Value too long')
  }
  
  // Validate key name
  if (!/^[a-zA-Z0-9_-]+$/.test(key)) {
    errors.push('Invalid parameter name')
  }
  
  return errors
}

// Validate object recursively
function validateObject(obj: any, path: string = ''): string[] {
  const errors: string[] = []
  
  if (typeof obj === 'object' && obj !== null) {
    for (const [key, value] of Object.entries(obj)) {
      const currentPath = path ? `${path}.${key}` : key
      
      if (typeof value === 'string') {
        const paramErrors = validateParameter(key, value)
        errors.push(...paramErrors.map(e => `${currentPath}: ${e}`))
      } else if (typeof value === 'object' && value !== null) {
        errors.push(...validateObject(value, currentPath))
      }
    }
  } else if (typeof obj === 'string') {
    const paramErrors = validateParameter('value', obj)
    errors.push(...paramErrors.map(e => `${path}: ${e}`))
  }
  
  return errors
}

// Validate headers
function validateHeaders(headers: Record<string, string>): string[] {
  const errors: string[] = []
  
  // Check for suspicious headers
  const suspiciousHeaders = [
    'x-forwarded-host',
    'x-original-url',
    'x-rewrite-url',
  ]
  
  for (const header of suspiciousHeaders) {
    if (headers[header.toLowerCase()]) {
      errors.push(`Suspicious header detected: ${header}`)
    }
  }
  
  // Validate user agent length
  const userAgent = headers['user-agent']
  if (userAgent && userAgent.length > 500) {
    errors.push('User agent too long')
  }
  
  return errors
}

// Check for malicious patterns
function checkForMaliciousPatterns(input: string): string[] {
  const errors: string[] = []
  
  for (const [patternType, patterns] of Object.entries(MALICIOUS_PATTERNS)) {
    for (const pattern of patterns) {
      if (pattern.test(input)) {
        errors.push(patternType)
        break // Only report each pattern type once
      }
    }
  }
  
  return errors
}

// Sanitize request data
async function sanitizeRequestData(request: NextRequest): Promise<Record<string, any>> {
  const sanitized: Record<string, any> = {}
  
  // Sanitize URL parameters
  const url = request.nextUrl
  const searchParams = Array.from(url.searchParams.entries())
  
  for (const [key, value] of searchParams) {
    sanitized[key] = sanitizeString(value)
  }
  
  // Sanitize request body
  if (['POST', 'PUT', 'PATCH'].includes(request.method)) {
    try {
      const body = await request.clone().json()
      sanitized.body = sanitizeObject(body)
    } catch (error) {
      sanitized.body = {}
    }
  }
  
  return sanitized
}

// Sanitize string
function sanitizeString(input: string): string {
  // Remove HTML tags
  let sanitized = input.replace(/<[^>]*>/g, '')
  
  // Escape special characters
  sanitized = sanitized
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
  
  // Remove control characters
  sanitized = sanitized.replace(/[\x00-\x1F\x7F]/g, '')
  
  // Trim and limit length
  sanitized = sanitized.trim().substring(0, 1000)
  
  return sanitized
}

// Sanitize object recursively
function sanitizeObject(obj: any): any {
  if (typeof obj === 'string') {
    return sanitizeString(obj)
  } else if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item))
  } else if (typeof obj === 'object' && obj !== null) {
    const sanitized: Record<string, any> = {}
    for (const [key, value] of Object.entries(obj)) {
      sanitized[key] = sanitizeObject(value)
    }
    return sanitized
  }
  
  return obj
}