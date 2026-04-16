// Contact form API route with security validation
import { NextRequest, NextResponse } from 'next/server'
import { securityProxy } from '@/lib/security/proxy'
import { SecurityLogger } from '@/lib/security/logger'
import { rateLimiters } from '@/lib/security/rate-limiter'
import { contactFormSchema } from '@/lib/security/input-validation'
import { validateCsrfToken } from '@/lib/security/input-validation'

const logger = new SecurityLogger()

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const path = request.nextUrl.pathname
  
  try {
    // 1. Apply rate limiting for contact form
    const rateLimitResult = await rateLimiters.contact(ip)
    if (!rateLimitResult.allowed) {
      logger.logSecurityEvent({
        type: 'CONTACT_RATE_LIMIT_EXCEEDED',
        ip,
        path,
        details: `Contact form rate limit exceeded: ${rateLimitResult.remaining}/${rateLimitResult.limit}`,
        severity: 'MEDIUM',
      })
      
      return NextResponse.json(
        { error: 'Too many contact attempts. Please try again later.' },
        { status: 429 }
      )
    }
    
    // 2. Apply security proxy
    const proxyResponse = await securityProxy(request)
    if (proxyResponse.status !== 200) {
      return proxyResponse
    }
    
    // 3. Parse and validate request body
    const body = await request.json().catch(() => {
      throw new Error('Invalid JSON in request body')
    })
    
    // 4. Validate CSRF token
    const csrfToken = body._csrf || request.headers.get('x-csrf-token')
    const storedToken = request.cookies.get('csrf-token')?.value
    
    if (!csrfToken || !storedToken || !validateCsrfToken(csrfToken, storedToken)) {
      logger.logSecurityEvent({
        type: 'CSRF_VALIDATION_FAILED',
        ip,
        path,
        details: 'CSRF token validation failed',
        severity: 'HIGH',
      })
      
      return NextResponse.json(
        { error: 'Invalid security token' },
        { status: 403 }
      )
    }
    
    // 5. Validate contact form data using Zod schema
    const validationResult = contactFormSchema.safeParse(body)
    
    if (!validationResult.success) {
      const errorMessages = validationResult.error.issues.map(issue => issue.message)
      
      logger.logSecurityEvent({
        type: 'CONTACT_FORM_VALIDATION_FAILED',
        ip,
        path,
        details: `Validation errors: ${errorMessages.join(', ')}`,
        severity: 'MEDIUM',
      })
      
      return NextResponse.json(
        { error: 'Validation failed', details: errorMessages },
        { status: 400 }
      )
    }
    
    const { name, email, message } = validationResult.data
    
    // 6. Sanitize input (additional security layer)
    const sanitizedName = name.replace(/[<>]/g, '')
    const sanitizedEmail = email.replace(/[<>]/g, '')
    const sanitizedMessage = message.replace(/[<>]/g, '')
    
    // 7. Check for suspicious patterns
    const suspiciousPatterns = [
      /<script/i,
      /javascript:/i,
      /on\w+=/i,
      /eval\(/i,
      /document\./i,
      /window\./i,
    ]
    
    const allInput = `${sanitizedName} ${sanitizedEmail} ${sanitizedMessage}`
    const hasSuspiciousPattern = suspiciousPatterns.some(pattern => pattern.test(allInput))
    
    if (hasSuspiciousPattern) {
      logger.logSecurityEvent({
        type: 'SUSPICIOUS_CONTACT_FORM_INPUT',
        ip,
        path,
        details: 'Suspicious patterns detected in contact form input',
        severity: 'HIGH',
      })
      
      return NextResponse.json(
        { error: 'Suspicious input detected' },
        { status: 400 }
      )
    }
    
    // 8. Log successful contact form submission
    logger.logSecurityEvent({
      type: 'CONTACT_FORM_SUBMITTED',
      ip,
      path,
      details: `Contact form submitted by ${sanitizedEmail}`,
      severity: 'LOW',
    })
    
    // 9. In production, you would:
    // - Send email notification
    // - Store in database
    // - Integrate with CRM
    
    // For now, simulate successful processing
    await new Promise(resolve => setTimeout(resolve, 500)) // Simulate processing
    
    // 10. Return success response
    return NextResponse.json({
      success: true,
      message: 'Message sent successfully',
      data: {
        name: sanitizedName,
        email: sanitizedEmail,
        message: sanitizedMessage.substring(0, 100) + '...', // Truncate for response
        timestamp: new Date().toISOString(),
      }
    })
    
  } catch (error) {
    // Log error
    logger.logSecurityEvent({
      type: 'CONTACT_FORM_ERROR',
      ip,
      path,
      details: `Error processing contact form: ${error}`,
      severity: 'HIGH',
    })
    
    // Return generic error (don't expose internal details)
    return NextResponse.json(
      { error: 'Failed to process contact form. Please try again.' },
      { status: 500 }
    )
  }
}

// GET - Contact form configuration (CSRF token, etc.)
export async function GET(request: NextRequest) {
  try {
    // Apply security proxy
    const proxyResponse = await securityProxy(request)
    if (proxyResponse.status !== 200) {
      return proxyResponse
    }
    
    // Generate CSRF token for the form
    const { generateCsrfToken } = await import('@/lib/security/input-validation')
    const csrfToken = generateCsrfToken()
    
    // Return configuration
    return NextResponse.json({
      success: true,
      data: {
        csrfToken,
        timestamp: new Date().toISOString(),
        security: {
          rateLimit: 5,
          rateLimitWindow: '1 hour',
          maxMessageLength: 5000,
          allowedFileTypes: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
          maxFileSize: '10MB',
        }
      }
    })
    
  } catch (error) {
    logger.logSecurityEvent({
      type: 'CONTACT_FORM_CONFIG_ERROR',
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      path: '/api/contact/send',
      details: `Error getting contact form config: ${error}`,
      severity: 'MEDIUM',
    })
    
    return NextResponse.json(
      { error: 'Failed to get contact form configuration' },
      { status: 500 }
    )
  }
}