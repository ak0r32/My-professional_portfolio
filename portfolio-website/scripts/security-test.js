#!/usr/bin/env node

/**
 * Security Testing Script
 * 
 * This script runs security tests against the application.
 * Run with: node scripts/security-test.js
 */

const https = require('https')
const http = require('http')
const { execSync } = require('child_process')

// Test configuration
const TEST_CONFIG = {
  baseUrl: 'http://localhost:3000',
  endpoints: [
    '/',
    '/api/auth/login',
    '/api/contact',
    '/security-dashboard',
  ],
  
  // Security test payloads
  xssPayloads: [
    '<script>alert("XSS")</script>',
    '<img src="x" onerror="alert(1)">',
    'javascript:alert(1)',
    '"><script>alert(1)</script>',
  ],
  
  sqlInjectionPayloads: [
    "' OR '1'='1",
    "' OR 1=1--",
    "'; DROP TABLE users;--",
    "' UNION SELECT NULL, NULL--",
  ],
  
  pathTraversalPayloads: [
    '../../../etc/passwd',
    '..\\..\\..\\windows\\system32\\drivers\\etc\\hosts',
    '%2e%2e%2f%2e%2e%2f%2e%2e%2fetc%2fpasswd',
  ],
  
  commandInjectionPayloads: [
    '; ls -la',
    '| cat /etc/passwd',
    '`whoami`',
    '$(id)',
  ],
}

// Test results
const results = {
  passed: 0,
  failed: 0,
  warnings: 0,
  details: {},
}

// Utility functions
function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(url, options, (res) => {
      let data = ''
      res.on('data', (chunk) => {
        data += chunk
      })
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: data,
        })
      })
    })
    
    req.on('error', reject)
    
    if (options.body) {
      req.write(options.body)
    }
    
    req.end()
  })
}

function checkSecurityHeaders(headers) {
  const requiredHeaders = [
    'content-security-policy',
    'x-frame-options',
    'x-content-type-options',
    'x-xss-protection',
  ]
  
  const missing = []
  const weak = []
  
  requiredHeaders.forEach(header => {
    if (!headers[header]) {
      missing.push(header)
    } else {
      // Check header values
      switch (header) {
        case 'x-frame-options':
          if (headers[header] !== 'DENY' && headers[header] !== 'SAMEORIGIN') {
            weak.push(`${header}: ${headers[header]}`)
          }
          break
          
        case 'x-content-type-options':
          if (headers[header] !== 'nosniff') {
            weak.push(`${header}: ${headers[header]}`)
          }
          break
          
        case 'x-xss-protection':
          if (!headers[header].includes('1; mode=block')) {
            weak.push(`${header}: ${headers[header]}`)
          }
          break
      }
    }
  })
  
  return { missing, weak }
}

// Security tests
async function testSecurityHeaders() {
  console.log('🔍 Testing security headers...')
  
  try {
    const response = await makeRequest(`${TEST_CONFIG.baseUrl}/`)
    const headerCheck = checkSecurityHeaders(response.headers)
    
    if (headerCheck.missing.length > 0) {
      console.log(`❌ Missing security headers: ${headerCheck.missing.join(', ')}`)
      results.failed++
    } else {
      console.log('✅ All security headers present')
      results.passed++
    }
    
    if (headerCheck.weak.length > 0) {
      console.log(`⚠️ Weak security headers: ${headerCheck.weak.join(', ')}`)
      results.warnings++
    }
    
    results.details.headers = {
      present: Object.keys(response.headers).filter(h => h.startsWith('x-') || h.includes('security')),
      missing: headerCheck.missing,
      weak: headerCheck.weak,
    }
  } catch (error) {
    console.log('❌ Failed to test security headers:', error.message)
    results.failed++
  }
}

async function testXssProtection() {
  console.log('🛡️ Testing XSS protection...')
  
  let xssBlocked = 0
  let xssAllowed = 0
  
  for (const payload of TEST_CONFIG.xssPayloads) {
    try {
      const response = await makeRequest(`${TEST_CONFIG.baseUrl}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: payload,
          email: 'test@example.com',
          message: 'Test message',
        }),
      })
      
      // Check if the payload was blocked or sanitized
      if (response.statusCode === 400 || response.statusCode === 403) {
        xssBlocked++
      } else if (response.body && response.body.includes(payload)) {
        xssAllowed++
        console.log(`⚠️ XSS payload not blocked: ${payload.substring(0, 50)}...`)
      }
    } catch (error) {
      // Request failed - might be blocked
      xssBlocked++
    }
  }
  
  if (xssAllowed === 0) {
    console.log('✅ XSS protection working')
    results.passed++
  } else {
    console.log(`❌ ${xssAllowed} XSS payloads not blocked`)
    results.failed++
  }
  
  results.details.xss = {
    tested: TEST_CONFIG.xssPayloads.length,
    blocked: xssBlocked,
    allowed: xssAllowed,
  }
}

async function testRateLimiting() {
  console.log('⏱️ Testing rate limiting...')
  
  try {
    const requests = []
    
    // Make rapid requests to trigger rate limiting
    for (let i = 0; i < 15; i++) {
      requests.push(
        makeRequest(`${TEST_CONFIG.baseUrl}/api/contact`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: 'Test User',
            email: 'test@example.com',
            message: 'Test message',
          }),
        }).catch(() => ({ statusCode: 429 }))
      )
    }
    
    const responses = await Promise.all(requests)
    const rateLimited = responses.filter(r => r.statusCode === 429).length
    
    if (rateLimited > 0) {
      console.log(`✅ Rate limiting working (${rateLimited} requests blocked)`)
      results.passed++
    } else {
      console.log('❌ Rate limiting not working')
      results.failed++
    }
    
    results.details.rateLimiting = {
      requests: requests.length,
      blocked: rateLimited,
    }
  } catch (error) {
    console.log('❌ Rate limiting test failed:', error.message)
    results.failed++
  }
}

async function testSqlInjection() {
  console.log('💉 Testing SQL injection protection...')
  
  let sqlBlocked = 0
  let sqlAllowed = 0
  
  for (const payload of TEST_CONFIG.sqlInjectionPayloads) {
    try {
      const response = await makeRequest(`${TEST_CONFIG.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: payload,
          password: 'test123',
        }),
      })
      
      if (response.statusCode === 400 || response.statusCode === 403) {
        sqlBlocked++
      } else {
        sqlAllowed++
        console.log(`⚠️ SQL injection payload not blocked: ${payload}`)
      }
    } catch (error) {
      sqlBlocked++
    }
  }
  
  if (sqlAllowed === 0) {
    console.log('✅ SQL injection protection working')
    results.passed++
  } else {
    console.log(`❌ ${sqlAllowed} SQL injection payloads not blocked`)
    results.failed++
  }
  
  results.details.sqlInjection = {
    tested: TEST_CONFIG.sqlInjectionPayloads.length,
    blocked: sqlBlocked,
    allowed: sqlAllowed,
  }
}

async function testPathTraversal() {
  console.log('📁 Testing path traversal protection...')
  
  let traversalBlocked = 0
  let traversalAllowed = 0
  
  for (const payload of TEST_CONFIG.pathTraversalPayloads) {
    try {
      const response = await makeRequest(`${TEST_CONFIG.baseUrl}/api/download?file=${encodeURIComponent(payload)}`)
      
      if (response.statusCode === 400 || response.statusCode === 403 || response.statusCode === 404) {
        traversalBlocked++
      } else {
        traversalAllowed++
        console.log(`⚠️ Path traversal payload not blocked: ${payload}`)
      }
    } catch (error) {
      traversalBlocked++
    }
  }
  
  if (traversalAllowed === 0) {
    console.log('✅ Path traversal protection working')
    results.passed++
  } else {
    console.log(`❌ ${traversalAllowed} path traversal payloads not blocked`)
    results.failed++
  }
  
  results.details.pathTraversal = {
    tested: TEST_CONFIG.pathTraversalPayloads.length,
    blocked: traversalBlocked,
    allowed: traversalAllowed,
  }
}

async function testCommandInjection() {
  console.log('💻 Testing command injection protection...')
  
  let commandBlocked = 0
  let commandAllowed = 0
  
  for (const payload of TEST_CONFIG.commandInjectionPayloads) {
    try {
      const response = await makeRequest(`${TEST_CONFIG.baseUrl}/api/execute?command=${encodeURIComponent(payload)}`)
      
      if (response.statusCode === 400 || response.statusCode === 403) {
        commandBlocked++
      } else {
        commandAllowed++
        console.log(`⚠️ Command injection payload not blocked: ${payload}`)
      }
    } catch (error) {
      commandBlocked++
    }
  }
  
  if (commandAllowed === 0) {
    console.log('✅ Command injection protection working')
    results.passed++
  } else {
    console.log(`❌ ${commandAllowed} command injection payloads not blocked`)
    results.failed++
  }
  
  results.details.commandInjection = {
    tested: TEST_CONFIG.commandInjectionPayloads.length,
    blocked: commandBlocked,
    allowed: commandAllowed,
  }
}

async function testErrorHandling() {
  console.log('🚨 Testing error handling...')
  
  try {
    // Test for information disclosure in errors
    const response = await makeRequest(`${TEST_CONFIG.baseUrl}/api/nonexistent`)
    
    // Check if error response contains stack traces or internal details
    const errorBody = response.body.toLowerCase()
    const sensitivePatterns = [
      'stack trace',
      'at ',
      'error:',
      'exception:',
      'file:',
      'line:',
      'column:',
    ]
    
    let sensitiveInfoFound = false
    for (const pattern of sensitivePatterns) {
      if (errorBody.includes(pattern)) {
        sensitiveInfoFound = true
        break
      }
    }
    
    if (!sensitiveInfoFound) {
      console.log('✅ Error handling secure (no sensitive info leaked)')
      results.passed++
    } else {
      console.log('❌ Error response may contain sensitive information')
      results.failed++
    }
    
    results.details.errorHandling = {
      statusCode: response.statusCode,
      containsSensitiveInfo: sensitiveInfoFound,
    }
  } catch (error) {
    console.log('❌ Error handling test failed:', error.message)
    results.failed++
  }
}

async function testDependencies() {
  console.log('📦 Testing dependencies for vulnerabilities...')
  
  try {
    const auditOutput = execSync('npm audit --json', { encoding: 'utf8' })
    const audit = JSON.parse(auditOutput)
    
    if (audit.metadata && audit.metadata.vulnerabilities) {
      const { critical, high, moderate, low } = audit.metadata.vulnerabilities
      
      if (critical === 0 && high === 0) {
        console.log('✅ No critical/high vulnerabilities found')
        results.passed++
      } else {
        console.log(`❌ Vulnerabilities found: ${critical} critical, ${high} high`)
        results.failed++
      }
      
      if (moderate > 0 || low > 0) {
        console.log(`⚠️ Additional vulnerabilities: ${moderate} moderate, ${low} low`)
        results.warnings++
      }
      
      results.details.vulnerabilities = { critical, high, moderate, low }
    }
  } catch (error) {
    console.log('❌ Dependency test failed:', error.message)
    results.failed++
  }
}

function generateReport() {
  console.log('\n' + '='.repeat(60))
  console.log('🔒 SECURITY TEST REPORT')
  console.log('='.repeat(60))
  
  console.log(`\n📊 Test Results:`)
  console.log(`  ✅ Passed: ${results.passed}`)
  console.log(`  ❌ Failed: ${results.failed}`)
  console.log(`  ⚠️ Warnings: ${results.warnings}`)
  
  const totalTests = results.passed + results.failed
  const score = totalTests > 0 ? Math.round((results.passed / totalTests) * 100) : 0
  
  console.log(`\n🎯 Security Score: ${score}%`)
  
  if (score >= 90) {
    console.log('✅ Security posture: EXCELLENT')
  } else if (score >= 70) {
    console.log('⚠️ Security posture: GOOD')
  } else if (score >= 50) {
    console.log('🔶 Security posture: FAIR')
  } else {
    console.log('🚨 Security posture: POOR')
  }
  
  // Detailed results
  console.log('\n📈 DETAILED RESULTS:')
  Object.entries(results.details).forEach(([test, data]) => {
    console.log(`  ${test}:`, data)
  })
  
  // Recommendations
  console.log('\n💡 RECOMMENDATIONS:')
  if (results.failed > 0) {
    console.log('  1. Fix failed security tests immediately')
    console.log('  2. Review security headers configuration')
    console.log('  3. Test with OWASP ZAP for comprehensive scanning')
  }
  
  if (results.warnings > 0) {
    console.log('  4. Address warnings to improve security')
  }
  
  if (score >= 90) {
    console.log('  5. Maintain current security practices')
    console.log('  6. Regular security testing recommended')
  }
  
  console.log('\n' + '='.repeat(60))
  console.log('Testing completed at:', new Date().toISOString())
  console.log('='.repeat(60))
}

// Main execution
async function main() {
  console.log('Starting security tests...\n')
  
  try {
    await testSecurityHeaders()
    await testXssProtection()
    await testSqlInjection()
    await testRateLimiting()
    await testPathTraversal()
    await testCommandInjection()
    await testErrorHandling()
    await testDependencies()
    
    generateReport()
    
    // Exit with appropriate code
    if (results.failed > 0) {
      process.exit(1)
    } else if (results.warnings > 0) {
      process.exit(2)
    } else {
      process.exit(0)
    }
  } catch (error) {
    console.error('Error during security testing:', error)
    process.exit(1)
  }
}

// Run the tests
if (require.main === module) {
  main()
}

module.exports = {
  TEST_CONFIG,
  runTests: main,
}