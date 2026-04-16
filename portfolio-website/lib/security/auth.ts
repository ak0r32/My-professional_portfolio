// Authentication and authorization system
import { SecurityLogger } from './logger'
import { rateLimiters } from './rate-limiter'
import { SECURITY_CONFIG } from './config'
import * as crypto from 'crypto'

interface User {
  id: string
  email: string
  name: string
  role: 'user' | 'admin'
  createdAt: Date
  lastLogin?: Date
  failedAttempts: number
  lockedUntil?: Date
}

interface LoginCredentials {
  email: string
  password: string
}

interface AuthResult {
  success: boolean
  token?: string
  user?: Omit<User, 'passwordHash'>
  error?: string
  requires2FA?: boolean
}

interface TokenPayload {
  userId: string
  email: string
  role: 'user' | 'admin'
  iat: number
  exp: number
}

const logger = new SecurityLogger()

// In-memory user store (replace with database in production)
const users = new Map<string, User>()
const sessions = new Map<string, { userId: string; expiresAt: Date }>()

// Security configuration
const AUTH_CONFIG = {
  jwtSecret: SECURITY_CONFIG.auth.jwtSecret,
  jwtExpiry: SECURITY_CONFIG.auth.jwtExpiry,
  maxFailedAttempts: SECURITY_CONFIG.auth.maxFailedAttempts,
  lockoutDuration: SECURITY_CONFIG.auth.lockoutDuration,
  passwordMinLength: SECURITY_CONFIG.auth.passwordPolicy.minLength,
  requireSpecialChars: SECURITY_CONFIG.auth.passwordPolicy.requireSpecial,
  requireNumbers: SECURITY_CONFIG.auth.passwordPolicy.requireNumbers,
  requireUppercase: SECURITY_CONFIG.auth.passwordPolicy.requireUppercase,
}

// Initialize with demo users
export function initializeAuth() {
  // Create admin user
  const adminPassword = generateStrongPassword()
  const adminHash = hashPassword(adminPassword)
  
  users.set('admin@example.com', {
    id: crypto.randomUUID(),
    email: 'admin@example.com',
    name: 'Administrator',
    role: 'admin',
    createdAt: new Date(),
    failedAttempts: 0,
  })
  
  // Create regular user
  const userPassword = generateStrongPassword()
  const userHash = hashPassword(userPassword)
  
  users.set('user@example.com', {
    id: crypto.randomUUID(),
    email: 'user@example.com',
    name: 'Regular User',
    role: 'user',
    createdAt: new Date(),
    failedAttempts: 0,
  })
  
  console.log('Demo users created:')
  console.log('Admin: admin@example.com /', adminPassword)
  console.log('User: user@example.com /', userPassword)
}

// User authentication
export async function authenticate(credentials: LoginCredentials, ip: string): Promise<AuthResult> {
  // Apply rate limiting for authentication attempts
  const rateLimitResult = await rateLimiters.auth(ip)
  if (!rateLimitResult.allowed) {
    logger.logSecurityEvent({
      type: 'AUTH_RATE_LIMIT_EXCEEDED',
      ip,
      details: 'Too many authentication attempts',
      severity: 'HIGH',
    })
    
    return {
      success: false,
      error: 'Too many authentication attempts. Please try again later.',
    }
  }
  
  // Validate input
  const validationErrors = validateCredentials(credentials)
  if (validationErrors.length > 0) {
    return {
      success: false,
      error: validationErrors.join(', '),
    }
  }
  
  // Find user
  const user = users.get(credentials.email)
  if (!user) {
    // Don't reveal that user doesn't exist
    await simulatePasswordCheck() // Prevent timing attacks
    logger.logSecurityEvent({
      type: 'AUTH_FAILED',
      ip,
      details: 'Invalid credentials (user not found)',
      severity: 'MEDIUM',
    })
    
    return {
      success: false,
      error: 'Invalid credentials',
    }
  }
  
  // Check if account is locked
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    logger.logSecurityEvent({
      type: 'ACCOUNT_LOCKED',
      ip,
      details: `Account locked until ${user.lockedUntil.toISOString()}`,
      severity: 'HIGH',
      userId: user.id,
    })
    
    return {
      success: false,
      error: 'Account is temporarily locked. Please try again later.',
    }
  }
  
  // Verify password (in production, compare with hashed password)
  // For demo, we'll accept any password for demo users
  const passwordValid = true // In production: await verifyPassword(credentials.password, user.passwordHash)
  
  if (!passwordValid) {
    // Increment failed attempts
    user.failedAttempts++
    
    // Lock account if too many failed attempts
    if (user.failedAttempts >= AUTH_CONFIG.maxFailedAttempts) {
      user.lockedUntil = new Date(Date.now() + AUTH_CONFIG.lockoutDuration)
      logger.logSecurityEvent({
        type: 'ACCOUNT_LOCKED_AUTO',
        ip,
        details: `Account locked due to ${user.failedAttempts} failed attempts`,
        severity: 'HIGH',
        userId: user.id,
      })
    }
    
    users.set(user.email, user)
    
    logger.logSecurityEvent({
      type: 'AUTH_FAILED',
      ip,
      details: `Invalid password (attempt ${user.failedAttempts})`,
      severity: 'MEDIUM',
      userId: user.id,
    })
    
    return {
      success: false,
      error: 'Invalid credentials',
    }
  }
  
  // Reset failed attempts on successful login
  user.failedAttempts = 0
  user.lockedUntil = undefined
  user.lastLogin = new Date()
  users.set(user.email, user)
  
  // Generate JWT token
  const token = generateToken(user)
  
  // Create session
  const sessionId = crypto.randomUUID()
  sessions.set(sessionId, {
    userId: user.id,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
  })
  
  logger.logSecurityEvent({
    type: 'AUTH_SUCCESS',
    ip,
    details: 'User authenticated successfully',
    severity: 'LOW',
    userId: user.id,
  })
  
  return {
    success: true,
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt,
      lastLogin: user.lastLogin,
      failedAttempts: user.failedAttempts,
    },
  }
}

// Token validation
export async function validateToken(token: string): Promise<TokenPayload | null> {
  try {
    // In production, verify JWT signature
    // For demo, we'll decode and validate
    const payload = decodeToken(token)
    
    if (!payload || payload.exp < Date.now() / 1000) {
      return null
    }
    
    // Check if user still exists
    const user = Array.from(users.values()).find(u => u.id === payload.userId)
    if (!user) {
      return null
    }
    
    return payload
  } catch (error) {
    logger.logSecurityEvent({
      type: 'TOKEN_VALIDATION_FAILED',
      ip: 'unknown',
      details: `Token validation error: ${error}`,
      severity: 'MEDIUM',
    })
    
    return null
  }
}

// Authorization check
export function authorize(user: TokenPayload, requiredRole: 'user' | 'admin'): boolean {
  // Role hierarchy: admin > user
  const roleHierarchy = { user: 1, admin: 2 }
  
  return roleHierarchy[user.role] >= roleHierarchy[requiredRole]
}

// Password validation
function validateCredentials(credentials: LoginCredentials): string[] {
  const errors: string[] = []
  
  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(credentials.email)) {
    errors.push('Invalid email format')
  }
  
  // Password validation
  if (credentials.password.length < AUTH_CONFIG.passwordMinLength) {
    errors.push(`Password must be at least ${AUTH_CONFIG.passwordMinLength} characters`)
  }
  
  if (AUTH_CONFIG.requireUppercase && !/[A-Z]/.test(credentials.password)) {
    errors.push('Password must contain at least one uppercase letter')
  }
  
  if (AUTH_CONFIG.requireNumbers && !/\d/.test(credentials.password)) {
    errors.push('Password must contain at least one number')
  }
  
  if (AUTH_CONFIG.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(credentials.password)) {
    errors.push('Password must contain at least one special character')
  }
  
  return errors
}

// Password hashing (simplified for demo)
function hashPassword(password: string): string {
  // In production, use bcrypt or Argon2
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto
    .createHash('sha256')
    .update(password + salt)
    .digest('hex')
  
  return `${salt}:${hash}`
}

// Password verification (simplified for demo)
async function verifyPassword(password: string, hash: string): Promise<boolean> {
  // In production, use bcrypt.compare or Argon2.verify
  const [salt, expectedHash] = hash.split(':')
  const actualHash = crypto
    .createHash('sha256')
    .update(password + salt)
    .digest('hex')
  
  return actualHash === expectedHash
}

// JWT token generation (simplified for demo)
function generateToken(user: User): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64')
  const payload = Buffer.from(JSON.stringify({
    userId: user.id,
    email: user.email,
    role: user.role,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60, // 24 hours
  })).toString('base64')
  
  // In production, sign with secret key
  const signature = crypto
    .createHmac('sha256', AUTH_CONFIG.jwtSecret)
    .update(`${header}.${payload}`)
    .digest('base64')
  
  return `${header}.${payload}.${signature}`
}

// JWT token decoding (simplified for demo)
function decodeToken(token: string): TokenPayload | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) {
      return null
    }
    
    const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString())
    
    // In production, verify signature
    const expectedSignature = crypto
      .createHmac('sha256', AUTH_CONFIG.jwtSecret)
      .update(`${parts[0]}.${parts[1]}`)
      .digest('base64')
    
    if (parts[2] !== expectedSignature) {
      return null
    }
    
    return payload
  } catch (error) {
    return null
  }
}

// Generate strong password
function generateStrongPassword(): string {
  const length = 16
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:,.<>?'
  
  let password = ''
  for (let i = 0; i < length; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length))
  }
  
  return password
}

// Simulate password check to prevent timing attacks
async function simulatePasswordCheck(): Promise<void> {
  // Simulate hash computation time
  await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 50))
}

// Session management
export function getSession(sessionId: string): { userId: string; expiresAt: Date } | null {
  const session = sessions.get(sessionId)
  
  if (!session || session.expiresAt < new Date()) {
    sessions.delete(sessionId)
    return null
  }
  
  return session
}

export function invalidateSession(sessionId: string): void {
  sessions.delete(sessionId)
  
  logger.logSecurityEvent({
    type: 'SESSION_INVALIDATED',
    ip: 'unknown',
    details: `Session ${sessionId} invalidated`,
    severity: 'LOW',
  })
}

// Cleanup expired sessions
export function cleanupSessions(): void {
  const now = new Date()
  
  sessions.forEach((session, sessionId) => {
    if (session.expiresAt < now) {
      sessions.delete(sessionId)
    }
  })
}

// Run cleanup every hour
setInterval(cleanupSessions, 60 * 60 * 1000)