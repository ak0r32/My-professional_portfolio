// Security API route for handling security-related operations
import { NextRequest, NextResponse } from 'next/server'
import { securityProxy } from '@/lib/security/proxy'
import { SecurityLogger } from '@/lib/security/logger'
import { rateLimiters } from '@/lib/security/rate-limiter'

const logger = new SecurityLogger()

// GET - Get security statistics
export async function GET(request: NextRequest) {
  try {
    // Apply security proxy
    const proxyResponse = await securityProxy(request)
    if (proxyResponse.status !== 200) {
      return proxyResponse
    }
    
    // Get security statistics
    const stats = logger.getStatistics()
    
    return NextResponse.json({
      success: true,
      data: {
        statistics: stats,
        timestamp: new Date().toISOString(),
      }
    })
  } catch (error) {
    logger.logSecurityEvent({
      type: 'API_ERROR',
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      path: '/api/security',
      details: `Error in security API: ${error}`,
      severity: 'HIGH',
    })
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST - Log security event
export async function POST(request: NextRequest) {
  try {
    // Apply security proxy
    const proxyResponse = await securityProxy(request)
    if (proxyResponse.status !== 200) {
      return proxyResponse
    }
    
    // Parse request body
    const body = await request.json().catch(() => ({}))
    
    // Validate required fields
    const { type, details, severity = 'MEDIUM' } = body
    
    if (!type || !details) {
      return NextResponse.json(
        { error: 'Missing required fields: type and details' },
        { status: 400 }
      )
    }
    
    // Log security event
    logger.logSecurityEvent({
      type,
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      path: request.nextUrl.pathname,
      details,
      severity: severity as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
      timestamp: new Date().toISOString(),
    })
    
    return NextResponse.json({
      success: true,
      message: 'Security event logged successfully',
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    logger.logSecurityEvent({
      type: 'API_ERROR',
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      path: '/api/security',
      details: `Error in security API: ${error}`,
      severity: 'HIGH',
    })
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT - Update security configuration
export async function PUT(request: NextRequest) {
  try {
    // Apply security proxy
    const proxyResponse = await securityProxy(request)
    if (proxyResponse.status !== 200) {
      return proxyResponse
    }
    
    // Check authorization (in production, implement proper auth)
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    // Parse request body
    const body = await request.json().catch(() => ({}))
    
    // Log configuration update
    logger.logSecurityEvent({
      type: 'SECURITY_CONFIG_UPDATE',
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      path: '/api/security',
      details: `Security configuration updated: ${JSON.stringify(body)}`,
      severity: 'HIGH',
    })
    
    return NextResponse.json({
      success: true,
      message: 'Security configuration updated (simulated)',
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    logger.logSecurityEvent({
      type: 'API_ERROR',
      ip: request.headers.get('x-forwarded-for') || 'unknown',
      path: '/api/security',
      details: `Error in security API: ${error}`,
      severity: 'HIGH',
    })
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}