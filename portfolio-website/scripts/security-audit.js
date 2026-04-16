#!/usr/bin/env node

/**
 * Security Audit Script
 * 
 * This script performs a comprehensive security audit of the project.
 * Run with: node scripts/security-audit.js
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

// Security audit configuration
const AUDIT_CONFIG = {
  // File patterns to check
  filePatterns: {
    config: ['next.config.js', 'package.json', 'tsconfig.json'],
    security: ['middleware.ts', 'lib/security/**/*.ts', 'lib/security/**/*.tsx'],
    env: ['.env.local', '.env.production', '.env.development'],
    components: ['components/**/*.tsx', 'app/**/*.tsx'],
  },
  
  // Security checks
  checks: {
    envVars: {
      required: ['JWT_SECRET', 'NEXT_PUBLIC_SITE_URL'],
      sensitive: ['JWT_SECRET', 'DATABASE_URL', 'API_KEY'],
    },
    
    dependencies: {
      securityPackages: ['helmet', 'bcrypt', 'jsonwebtoken', 'validator', 'zod'],
      outdatedThreshold: 30, // days
    },
    
    codePatterns: {
      dangerous: [
        'eval(',
        'Function(',
        'setTimeout(',
        'setInterval(',
        'innerHTML',
        'outerHTML',
        'document.write',
        'window.location',
        'localStorage',
        'sessionStorage',
      ],
      
      security: [
        'Content-Security-Policy',
        'X-Frame-Options',
        'X-Content-Type-Options',
        'Strict-Transport-Security',
        'X-XSS-Protection',
        'rateLimit',
        'sanitize',
        'validate',
        'escape',
        'csrf',
      ],
    },
  },
  
  // Scoring weights
  weights: {
    envVars: 20,
    dependencies: 15,
    headers: 25,
    inputValidation: 20,
    errorHandling: 10,
    logging: 10,
  },
}

// Results storage
const results = {
  score: 0,
  maxScore: 100,
  issues: [],
  warnings: [],
  recommendations: [],
  details: {},
}

// Utility functions
function readFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8')
  } catch (error) {
    return null
  }
}

function findFiles(pattern) {
  try {
    const output = execSync(`find . -name "${pattern}" -type f`, { encoding: 'utf8' })
    return output.trim().split('\n').filter(Boolean)
  } catch (error) {
    return []
  }
}

// Security checks
function checkEnvironmentVariables() {
  console.log('🔍 Checking environment variables...')
  
  const envContent = readFile('.env.local')
  if (!envContent) {
    results.issues.push('No .env.local file found')
    return
  }
  
  // Check for required variables
  AUDIT_CONFIG.checks.envVars.required.forEach(variable => {
    if (!envContent.includes(variable)) {
      results.issues.push(`Missing required environment variable: ${variable}`)
    }
  })
  
  // Check for default values
  if (envContent.includes('your-super-secret-jwt-key-change-this-in-production')) {
    results.issues.push('JWT_SECRET is using default value (CHANGE IN PRODUCTION!)')
  }
  
  // Check for sensitive variables in code
  const codeFiles = findFiles('*.ts').concat(findFiles('*.tsx'), findFiles('*.js'))
  codeFiles.forEach(file => {
    const content = readFile(file)
    if (content) {
      AUDIT_CONFIG.checks.envVars.sensitive.forEach(variable => {
        if (content.includes(variable) && !content.includes(`process.env.${variable}`)) {
          results.warnings.push(`Potential hardcoded sensitive variable in ${file}: ${variable}`)
        }
      })
    }
  })
  
  results.details.envVars = {
    checked: AUDIT_CONFIG.checks.envVars.required.length,
    missing: results.issues.filter(i => i.includes('Missing required')).length,
  }
}

function checkDependencies() {
  console.log('📦 Checking dependencies...')
  
  const packageJson = JSON.parse(readFile('package.json') || '{}')
  const dependencies = {
    ...packageJson.dependencies,
    ...packageJson.devDependencies,
  }
  
  // Check for security packages
  const missingSecurityPackages = []
  AUDIT_CONFIG.checks.dependencies.securityPackages.forEach(pkg => {
    if (!dependencies[pkg]) {
      missingSecurityPackages.push(pkg)
    }
  })
  
  if (missingSecurityPackages.length > 0) {
    results.recommendations.push(`Consider adding security packages: ${missingSecurityPackages.join(', ')}`)
  }
  
  // Check for outdated dependencies
  try {
    const outdated = JSON.parse(execSync('npm outdated --json', { encoding: 'utf8' }))
    const outdatedCount = Object.keys(outdated).length
    
    if (outdatedCount > 0) {
      results.warnings.push(`${outdatedCount} outdated dependencies found`)
    }
  } catch (error) {
    // npm outdated returns non-zero when packages are outdated
    results.warnings.push('Some dependencies may be outdated')
  }
  
  // Check for known vulnerabilities
  try {
    const auditOutput = execSync('npm audit --json 2>&1', { encoding: 'utf8' })
    
    // Check if npm audit was successful
    if (auditOutput.includes('npm ERR!')) {
      results.warnings.push('npm audit failed to run (check execution policy)')
    } else {
      try {
        const audit = JSON.parse(auditOutput)
        
        if (audit.metadata && audit.metadata.vulnerabilities) {
          const { critical, high, moderate, low } = audit.metadata.vulnerabilities
          
          if (critical > 0 || high > 0) {
            results.issues.push(`Critical/High vulnerabilities found: ${critical} critical, ${high} high`)
          }
          
          if (moderate > 0) {
            results.warnings.push(`Moderate vulnerabilities found: ${moderate}`)
          }
          
          results.details.vulnerabilities = { critical, high, moderate, low }
        }
      } catch (parseError) {
        results.warnings.push('Could not parse npm audit output')
      }
    }
  } catch (error) {
    results.warnings.push('Could not run npm audit (execution policy may be blocking)')
  }
  
  results.details.dependencies = {
    total: Object.keys(dependencies).length,
    securityPackages: AUDIT_CONFIG.checks.dependencies.securityPackages.filter(p => dependencies[p]).length,
  }
}

function checkSecurityHeaders() {
  console.log('🛡️ Checking security headers...')
  
  const middlewareContent = readFile('middleware.ts')
  const nextConfigContent = readFile('next.config.js')
  
  let headersFound = 0
  const requiredHeaders = [
    'Content-Security-Policy',
    'X-Frame-Options',
    'X-Content-Type-Options',
    'Strict-Transport-Security',
    'X-XSS-Protection',
    'Referrer-Policy',
  ]
  
  const allContent = [middlewareContent, nextConfigContent].filter(Boolean).join('\n')
  
  requiredHeaders.forEach(header => {
    if (allContent.includes(header)) {
      headersFound++
    } else {
      results.recommendations.push(`Add ${header} security header`)
    }
  })
  
  // Check CSP configuration
  if (allContent.includes('Content-Security-Policy')) {
    if (!allContent.includes("'self'")) {
      results.warnings.push('CSP may be too permissive')
    }
    
    if (allContent.includes("'unsafe-inline'") || allContent.includes("'unsafe-eval'")) {
      results.warnings.push('CSP contains unsafe directives')
    }
  }
  
  results.details.headers = {
    required: requiredHeaders.length,
    found: headersFound,
    score: Math.round((headersFound / requiredHeaders.length) * 100),
  }
}

function checkInputValidation() {
  console.log('✅ Checking input validation...')
  
  const securityFiles = findFiles('*.ts').filter(f => f.includes('security'))
  let validationFound = false
  let sanitizationFound = false
  
  securityFiles.forEach(file => {
    const content = readFile(file)
    if (content) {
      if (content.includes('validate') || content.includes('Validation') || content.includes('zod') || content.includes('Zod')) {
        validationFound = true
      }
      
      if (content.includes('sanitize') || content.includes('escape') || content.includes('validator')) {
        sanitizationFound = true
      }
    }
  })
  
  // Check contact form
  const contactForm = readFile('components/sections/contact-section.tsx')
  if (contactForm) {
    if (!contactForm.includes('validate') && !contactForm.includes('Zod') && !contactForm.includes('zod')) {
      results.recommendations.push('Add input validation to contact form')
    } else {
      validationFound = true
    }
    
    if (contactForm.includes('innerHTML') || contactForm.includes('dangerouslySetInnerHTML')) {
      results.issues.push('Contact form may be vulnerable to XSS')
    }
  }
  
  // Check for Zod schemas
  const zodFiles = findFiles('*.ts').filter(f => f.includes('validation'))
  zodFiles.forEach(file => {
    const content = readFile(file)
    if (content && content.includes('z.object')) {
      validationFound = true
    }
  })
  
  results.details.inputValidation = {
    validation: validationFound,
    sanitization: sanitizationFound,
  }
}

function checkErrorHandling() {
  console.log('🚨 Checking error handling...')
  
  const codeFiles = findFiles('*.tsx').slice(0, 10) // Check first 10 files
  const layoutFile = readFile('app/layout.tsx')
  
  let tryCatchFound = false
  let errorBoundaryFound = false
  
  // Check layout for ErrorBoundary
  if (layoutFile && layoutFile.includes('ErrorBoundary')) {
    errorBoundaryFound = true
  }
  
  codeFiles.forEach(file => {
    const content = readFile(file)
    if (content) {
      if (content.includes('try {') && content.includes('} catch')) {
        tryCatchFound = true
      }
      
      if (content.includes('ErrorBoundary') || content.includes('error.js') || content.includes('error-boundary')) {
        errorBoundaryFound = true
      }
      
      // Check for console.error in production code
      if (content.includes('console.error') && !file.includes('test') && !file.includes('error-boundary')) {
        results.warnings.push(`console.error found in ${file} (may leak sensitive info)`)
      }
    }
  })
  
  // Check for error boundary component
  const errorBoundaryFile = readFile('components/error-boundary.tsx')
  if (errorBoundaryFile) {
    errorBoundaryFound = true
  }
  
  results.details.errorHandling = {
    tryCatch: tryCatchFound,
    errorBoundary: errorBoundaryFound,
  }
}

function checkLogging() {
  console.log('📝 Checking logging...')
  
  const securityFiles = findFiles('*.ts').filter(f => f.includes('security'))
  let securityLoggingFound = false
  let auditLoggingFound = false
  
  securityFiles.forEach(file => {
    const content = readFile(file)
    if (content) {
      if (content.includes('logSecurityEvent') || content.includes('SecurityLogger') || content.includes('logger.ts')) {
        securityLoggingFound = true
      }
      
      if (content.includes('audit') || content.includes('Audit') || content.includes('security-audit')) {
        auditLoggingFound = true
      }
    }
  })
  
  // Check for logger file
  const loggerFile = readFile('lib/security/logger.ts')
  if (loggerFile) {
    securityLoggingFound = true
    if (loggerFile.includes('audit') || loggerFile.includes('Audit')) {
      auditLoggingFound = true
    }
  }
  
  // Check for audit script
  const auditScript = readFile('scripts/security-audit.js')
  if (auditScript) {
    auditLoggingFound = true
  }
  
  results.details.logging = {
    securityLogging: securityLoggingFound,
    auditLogging: auditLoggingFound,
  }
}

function checkDangerousPatterns() {
  console.log('⚠️ Checking for dangerous patterns...')
  
  const codeFiles = findFiles('*.ts').concat(findFiles('*.tsx'), findFiles('*.js'))
  
  codeFiles.forEach(file => {
    const content = readFile(file)
    if (content) {
      AUDIT_CONFIG.checks.codePatterns.dangerous.forEach(pattern => {
        if (content.includes(pattern)) {
          results.warnings.push(`Potential dangerous pattern in ${file}: ${pattern}`)
        }
      })
      
      AUDIT_CONFIG.checks.codePatterns.security.forEach(pattern => {
        if (content.includes(pattern)) {
          // This is good, but we'll just note it
        }
      })
    }
  })
}

function calculateScore() {
  let score = 0
  
  // Environment variables (20 points)
  const envScore = results.details.envVars ? 
    (results.details.envVars.checked - results.details.envVars.missing) / results.details.envVars.checked * 20 : 0
  score += envScore
  
  // Dependencies (15 points)
  const depScore = results.details.dependencies ?
    results.details.dependencies.securityPackages / AUDIT_CONFIG.checks.dependencies.securityPackages.length * 15 : 0
  score += depScore
  
  // Headers (25 points)
  const headerScore = results.details.headers ?
    results.details.headers.score / 100 * 25 : 0
  score += headerScore
  
  // Input validation (20 points)
  const validationScore = results.details.inputValidation ?
    ((results.details.inputValidation.validation ? 10 : 0) + (results.details.inputValidation.sanitization ? 10 : 0)) : 0
  score += validationScore
  
  // Error handling (10 points)
  const errorScore = results.details.errorHandling ?
    ((results.details.errorHandling.tryCatch ? 5 : 0) + (results.details.errorHandling.errorBoundary ? 5 : 0)) : 0
  score += errorScore
  
  // Logging (10 points)
  const loggingScore = results.details.logging ?
    ((results.details.logging.securityLogging ? 5 : 0) + (results.details.logging.auditLogging ? 5 : 0)) : 0
  score += loggingScore
  
  results.score = Math.round(score)
  
  // Deduct points for issues
  results.score -= results.issues.length * 5
  results.score -= results.warnings.length * 2
  
  // Ensure score is between 0 and 100
  results.score = Math.max(0, Math.min(100, results.score))
}

function generateReport() {
  console.log('\n' + '='.repeat(60))
  console.log('🔒 SECURITY AUDIT REPORT')
  console.log('='.repeat(60))
  
  console.log(`\n📊 Overall Security Score: ${results.score}/100`)
  
  if (results.score >= 80) {
    console.log('✅ Security posture: EXCELLENT')
  } else if (results.score >= 60) {
    console.log('⚠️ Security posture: GOOD (room for improvement)')
  } else if (results.score >= 40) {
    console.log('🔶 Security posture: FAIR (needs attention)')
  } else {
    console.log('🚨 Security posture: POOR (immediate action required)')
  }
  
  // Details
  console.log('\n📈 DETAILED SCORING:')
  Object.entries(results.details).forEach(([category, data]) => {
    console.log(`  ${category}:`, data)
  })
  
  // Issues
  if (results.issues.length > 0) {
    console.log('\n🚨 CRITICAL ISSUES:')
    results.issues.forEach(issue => {
      console.log(`  • ${issue}`)
    })
  }
  
  // Warnings
  if (results.warnings.length > 0) {
    console.log('\n⚠️ WARNINGS:')
    results.warnings.forEach(warning => {
      console.log(`  • ${warning}`)
    })
  }
  
  // Recommendations
  if (results.recommendations.length > 0) {
    console.log('\n💡 RECOMMENDATIONS:')
    results.recommendations.forEach(rec => {
      console.log(`  • ${rec}`)
    })
  }
  
  // Next steps
  console.log('\n🎯 NEXT STEPS:')
  if (results.score < 60) {
    console.log('  1. Address critical issues immediately')
    console.log('  2. Implement missing security headers')
    console.log('  3. Add input validation and sanitization')
    console.log('  4. Update outdated dependencies')
  } else if (results.score < 80) {
    console.log('  1. Fix warnings and implement recommendations')
    console.log('  2. Consider adding advanced security features')
    console.log('  3. Regular security testing recommended')
  } else {
    console.log('  1. Maintain current security practices')
    console.log('  2. Regular security audits recommended')
    console.log('  3. Consider penetration testing')
  }
  
  console.log('\n' + '='.repeat(60))
  console.log('Audit completed at:', new Date().toISOString())
  console.log('='.repeat(60))
}

// Main execution
async function main() {
  console.log('Starting security audit...\n')
  
  try {
    checkEnvironmentVariables()
    checkDependencies()
    checkSecurityHeaders()
    checkInputValidation()
    checkErrorHandling()
    checkLogging()
    checkDangerousPatterns()
    
    calculateScore()
    generateReport()
    
    // Exit with appropriate code
    if (results.issues.length > 0) {
      process.exit(1)
    } else if (results.score < 60) {
      process.exit(2)
    } else {
      process.exit(0)
    }
  } catch (error) {
    console.error('Error during security audit:', error)
    process.exit(1)
  }
}

// Run the audit
if (require.main === module) {
  main()
}

module.exports = {
  AUDIT_CONFIG,
  runAudit: main,
}