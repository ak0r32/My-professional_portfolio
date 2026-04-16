// Comprehensive input validation and sanitization utilities
import { SecurityLogger } from './logger'
import { z } from 'zod'
import validator from 'validator'

const logger = new SecurityLogger()

// Zod validation schemas
export const contactFormSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be at most 50 characters')
    .regex(/^[a-zA-Z\s]+$/, 'Name can only contain letters and spaces'),
  
  email: z.string()
    .email('Invalid email address')
    .min(5, 'Email must be at least 5 characters')
    .max(100, 'Email must be at most 100 characters'),
  
  message: z.string()
    .min(10, 'Message must be at least 10 characters')
    .max(5000, 'Message must be at most 5000 characters'),
})

export const loginFormSchema = z.object({
  email: z.string()
    .email('Invalid email address')
    .min(5, 'Email must be at least 5 characters')
    .max(100, 'Email must be at most 100 characters'),
  
  password: z.string()
    .min(12, 'Password must be at least 12 characters')
    .max(100, 'Password must be at most 100 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/\d/, 'Password must contain at least one number')
    .regex(/[@$!%*?&]/, 'Password must contain at least one special character (@$!%*?&)'),
})

export const fileUploadSchema = z.object({
  filename: z.string()
    .min(1, 'Filename is required')
    .max(255, 'Filename must be at most 255 characters')
    .regex(/^[a-zA-Z0-9_\-. ]+$/, 'Filename contains invalid characters'),
  
  fileType: z.string()
    .refine(type => ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'].includes(type), 
      'File type not allowed'),
  
  fileSize: z.number()
    .max(10 * 1024 * 1024, 'File size must be less than 10MB'),
})

// Validation patterns (backup for simple validation)
const VALIDATION_PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
  url: /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/,
  ipAddress: /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/,
  username: /^[a-zA-Z0-9_-]{3,20}$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{12,}$/,
  name: /^[a-zA-Z\s]{2,50}$/,
  message: /^[\s\S]{10,5000}$/,
  filename: /^[a-zA-Z0-9_\-. ]{1,255}$/,
  fileExtension: /\.(jpg|jpeg|png|gif|pdf|doc|docx|txt|csv)$/i,
}

// Malicious patterns to block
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
    /expression\(/i,
    /url\(/i,
  ],
  commandInjection: [
    /(\|\||&&|;|`|\$\(|\n)/,
    /(\b(cmd|bash|sh|powershell|python|perl|ruby)\b)/i,
  ],
  pathTraversal: [
    /\.\.\//g,
    /\.\.\\/g,
    /\/etc\/passwd/i,
    /\/winnt\/system32/i,
    /C:\\/i,
  ],
}

interface ValidationResult {
  isValid: boolean
  errors: string[]
  sanitizedValue?: string
}

interface ValidationOptions {
  required?: boolean
  minLength?: number
  maxLength?: number
  pattern?: RegExp
  customValidator?: (value: string) => boolean
  fieldName?: string
}

export class InputValidator {
  private ip: string
  private path: string
  
  constructor(ip: string = 'unknown', path: string = 'unknown') {
    this.ip = ip
    this.path = path
  }
  
  // Validate email address
  validateEmail(email: string, options: ValidationOptions = {}): ValidationResult {
    const defaultOptions: ValidationOptions = {
      required: true,
      pattern: VALIDATION_PATTERNS.email,
      fieldName: 'email',
    }
    
    return this.validateField(email, { ...defaultOptions, ...options })
  }
  
  // Validate name
  validateName(name: string, options: ValidationOptions = {}): ValidationResult {
    const defaultOptions: ValidationOptions = {
      required: true,
      pattern: VALIDATION_PATTERNS.name,
      minLength: 2,
      maxLength: 50,
      fieldName: 'name',
    }
    
    return this.validateField(name, { ...defaultOptions, ...options })
  }
  
  // Validate message
  validateMessage(message: string, options: ValidationOptions = {}): ValidationResult {
    const defaultOptions: ValidationOptions = {
      required: true,
      minLength: 10,
      maxLength: 5000,
      fieldName: 'message',
    }
    
    return this.validateField(message, { ...defaultOptions, ...options })
  }
  
  // Validate password
  validatePassword(password: string, options: ValidationOptions = {}): ValidationResult {
    const defaultOptions: ValidationOptions = {
      required: true,
      pattern: VALIDATION_PATTERNS.password,
      minLength: 12,
      fieldName: 'password',
    }
    
    return this.validateField(password, { ...defaultOptions, ...options })
  }
  
  // Validate file upload
  validateFile(file: File, options: {
    allowedTypes?: string[]
    maxSize?: number
    required?: boolean
  } = {}): ValidationResult {
    const errors: string[] = []
    const defaultOptions = {
      allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
      maxSize: 10 * 1024 * 1024, // 10MB
      required: false,
    }
    
    const config = { ...defaultOptions, ...options }
    
    // Check if file is required but not provided
    if (config.required && !file) {
      errors.push('File is required')
      return { isValid: false, errors }
    }
    
    if (!file) {
      return { isValid: true, errors: [] }
    }
    
    // Check file type
    if (!config.allowedTypes.includes(file.type)) {
      errors.push(`File type ${file.type} is not allowed`)
    }
    
    // Check file size
    if (file.size > config.maxSize) {
      errors.push(`File size ${this.formatFileSize(file.size)} exceeds maximum ${this.formatFileSize(config.maxSize)}`)
    }
    
    // Check filename for malicious patterns
    const filenameResult = this.validateField(file.name, {
      pattern: VALIDATION_PATTERNS.filename,
      fieldName: 'filename',
    })
    
    if (!filenameResult.isValid) {
      errors.push(...filenameResult.errors)
    }
    
    // Check for malicious content in filename
    const maliciousErrors = this.checkForMaliciousPatterns(file.name)
    if (maliciousErrors.length > 0) {
      errors.push(...maliciousErrors.map(e => `Filename contains ${e}`))
    }
    
    // Log security event if malicious patterns detected
    if (maliciousErrors.length > 0) {
      logger.logSecurityEvent({
        type: 'MALICIOUS_FILE_UPLOAD',
        ip: this.ip,
        path: this.path,
        details: `Malicious patterns in filename: ${maliciousErrors.join(', ')}`,
        severity: 'HIGH',
      })
    }
    
    return {
      isValid: errors.length === 0,
      errors,
    }
  }
  
  // Generic field validation
  validateField(value: string, options: ValidationOptions = {}): ValidationResult {
    const errors: string[] = []
    const defaultOptions: ValidationOptions = {
      required: false,
      minLength: 0,
      maxLength: 1000,
      fieldName: 'field',
    }
    
    const config = { ...defaultOptions, ...options }
    
    // Check if required
    if (config.required && (!value || value.trim().length === 0)) {
      errors.push(`${config.fieldName} is required`)
      return { isValid: false, errors }
    }
    
    // If not required and empty, return valid
    if (!config.required && (!value || value.trim().length === 0)) {
      return { isValid: true, errors: [], sanitizedValue: '' }
    }
    
    const trimmedValue = value.trim()
    
    // Check min length
    if (trimmedValue.length < config.minLength!) {
      errors.push(`${config.fieldName} must be at least ${config.minLength} characters`)
    }
    
    // Check max length
    if (trimmedValue.length > config.maxLength!) {
      errors.push(`${config.fieldName} must be at most ${config.maxLength} characters`)
    }
    
    // Check pattern
    if (config.pattern && !config.pattern.test(trimmedValue)) {
      errors.push(`${config.fieldName} format is invalid`)
    }
    
    // Check custom validator
    if (config.customValidator && !config.customValidator(trimmedValue)) {
      errors.push(`${config.fieldName} validation failed`)
    }
    
    // Check for malicious patterns
    const maliciousErrors = this.checkForMaliciousPatterns(trimmedValue)
    if (maliciousErrors.length > 0) {
      errors.push(...maliciousErrors.map(e => `${config.fieldName} contains ${e}`))
      
      // Log security event
      logger.logSecurityEvent({
        type: 'MALICIOUS_INPUT_DETECTED',
        ip: this.ip,
        path: this.path,
        details: `Malicious patterns in ${config.fieldName}: ${maliciousErrors.join(', ')}`,
        severity: 'HIGH',
      })
    }
    
    // Sanitize value if validation passes
    let sanitizedValue = trimmedValue
    if (errors.length === 0) {
      sanitizedValue = this.sanitizeInput(trimmedValue)
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      sanitizedValue,
    }
  }
  
  // Check for malicious patterns
  private checkForMaliciousPatterns(input: string): string[] {
    const detectedPatterns: string[] = []
    
    for (const [patternType, patterns] of Object.entries(MALICIOUS_PATTERNS)) {
      for (const pattern of patterns) {
        if (pattern.test(input)) {
          detectedPatterns.push(patternType)
          break // Only report each pattern type once
        }
      }
    }
    
    return detectedPatterns
  }
  
  // Sanitize input
  private sanitizeInput(input: string): string {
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
    
    // Normalize whitespace
    sanitized = sanitized.replace(/\s+/g, ' ').trim()
    
    return sanitized
  }
  
  // Format file size
  private formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }
  
  // Validate contact form data using Zod
  validateContactForm(data: {
    name: string
    email: string
    message: string
  }): ValidationResult {
    try {
      const result = contactFormSchema.safeParse(data)
      
      if (!result.success) {
        const errors = result.error.issues.map(issue => issue.message)
        return {
          isValid: false,
          errors,
        }
      }
      
      // Sanitize the validated data
      const sanitizedData = {
        name: this.sanitizeInput(data.name),
        email: this.sanitizeInput(data.email),
        message: this.sanitizeInput(data.message),
      }
      
      return {
        isValid: true,
        errors: [],
        sanitizedValue: JSON.stringify(sanitizedData),
      }
    } catch (error) {
      return {
        isValid: false,
        errors: ['Validation error occurred'],
      }
    }
  }
  
  // Validate login form data
  validateLoginForm(data: {
    email: string
    password: string
  }): ValidationResult {
    const errors: string[] = []
    
    // Validate email
    const emailResult = this.validateEmail(data.email)
    if (!emailResult.isValid) {
      errors.push(...emailResult.errors)
    }
    
    // Validate password
    const passwordResult = this.validatePassword(data.password)
    if (!passwordResult.isValid) {
      errors.push(...passwordResult.errors)
    }
    
    return {
      isValid: errors.length === 0,
      errors,
    }
  }
}

// Utility functions
export function sanitizeHtml(html: string): string {
  // Basic HTML sanitization
  const allowedTags = ['b', 'i', 'u', 'strong', 'em', 'p', 'br', 'ul', 'ol', 'li', 'a']
  const allowedAttributes = ['href', 'target', 'rel']
  
  // Remove all tags except allowed ones
  const sanitized = html.replace(/<(\/?)([^>]+)>/g, (match, slash, tagName) => {
    const tag = tagName.split(' ')[0].toLowerCase()
    
    if (allowedTags.includes(tag)) {
      // Remove all attributes except allowed ones
      if (tag === 'a') {
        const attrs = tagName.match(/(\w+)="([^"]*)"/g) || []
        const filteredAttrs = attrs
          .filter((attr: string) => {
            const [name] = attr.split('=')
            return allowedAttributes.includes(name)
          })
          .join(' ')
        
        return `<${slash}${tag} ${filteredAttrs}>`.replace(/\s+>/g, '>')
      }
      
      return `<${slash}${tag}>`
    }
    
    return ''
  })
  
  return sanitized
}

export function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }
  
  return text.replace(/[&<>"']/g, m => map[m])
}

export function validateUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return ['http:', 'https:'].includes(parsed.protocol)
  } catch {
    return false
  }
}

export function generateCsrfToken(): string {
  return crypto.randomUUID()
}

export function validateCsrfToken(token: string, storedToken: string): boolean {
  // Use constant-time comparison to prevent timing attacks
  if (token.length !== storedToken.length) {
    return false
  }
  
  let result = 0
  for (let i = 0; i < token.length; i++) {
    result |= token.charCodeAt(i) ^ storedToken.charCodeAt(i)
  }
  
  return result === 0
}