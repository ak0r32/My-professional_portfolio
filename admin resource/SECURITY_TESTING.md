# Security Testing Guide

## 1. Authentication Testing

### Test 1.1: Password Strength Validation
```bash
# Should fail - weak password
curl -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "weak"
  }'

# Should succeed - strong password
curl -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "SecurePass123!"
  }'
```

### Test 1.2: Account Lockout
```bash
# Make 5 failed login attempts
for i in {1..5}; do
  curl -X POST http://localhost:5000/api/users/login \
    -H "Content-Type: application/json" \
    -d '{
      "email": "test@example.com",
      "password": "wrongpassword"
    }'
done

# 6th attempt should be locked
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }'
```

### Test 1.3: JWT Token Expiration
```bash
# Get token from login
TOKEN=$(curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }' | jq -r '.data.token')

# Use token immediately (should work)
curl -X GET http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer $TOKEN"

# Wait 15 minutes and try again (should fail)
sleep 900
curl -X GET http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer $TOKEN"
```

## 2. Authorization Testing

### Test 2.1: Role-Based Access Control
```bash
# Login as admin
ADMIN_TOKEN=$(curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "AdminPass123!"
  }' | jq -r '.data.token')

# Admin can upload resources
curl -X POST http://localhost:5000/api/resources \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -F "file=@test.pdf" \
  -F "title=Test Resource" \
  -F "description=Test Description" \
  -F "type=pdf" \
  -F "category=1"

# Login as regular user
USER_TOKEN=$(curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "UserPass123!"
  }' | jq -r '.data.token')

# User cannot upload resources (should fail)
curl -X POST http://localhost:5000/api/resources \
  -H "Authorization: Bearer $USER_TOKEN" \
  -F "file=@test.pdf" \
  -F "title=Test Resource" \
  -F "description=Test Description" \
  -F "type=pdf" \
  -F "category=1"
```

## 3. File Upload Security Testing

### Test 3.1: File Type Validation
```bash
# Create test files
echo "test content" > test.txt
echo "<?php system('whoami'); ?>" > malicious.php

# Try uploading PHP file (should fail)
curl -X POST http://localhost:5000/api/resources \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -F "file=@malicious.php" \
  -F "title=Malicious" \
  -F "description=Test" \
  -F "type=pdf" \
  -F "category=1"

# Try uploading text file (should succeed)
curl -X POST http://localhost:5000/api/resources \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -F "file=@test.txt" \
  -F "title=Test" \
  -F "description=Test" \
  -F "type=note" \
  -F "category=1"
```

### Test 3.2: File Size Limit
```bash
# Create large file (>50MB)
dd if=/dev/zero of=large.bin bs=1M count=51

# Try uploading (should fail)
curl -X POST http://localhost:5000/api/resources \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -F "file=@large.bin" \
  -F "title=Large File" \
  -F "description=Test" \
  -F "type=pdf" \
  -F "category=1"
```

### Test 3.3: Path Traversal Prevention
```bash
# Try path traversal in filename
curl -X POST http://localhost:5000/api/resources \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -F "file=@test.pdf;filename=../../etc/passwd" \
  -F "title=Path Traversal" \
  -F "description=Test" \
  -F "type=pdf" \
  -F "category=1"
```

## 4. Input Validation Testing

### Test 4.1: SQL Injection Prevention
```bash
# Try SQL injection in search
curl -X GET "http://localhost:5000/api/resources?search=test' OR '1'='1" \
  -H "Authorization: Bearer $USER_TOKEN"

# Try SQL injection in title
curl -X POST http://localhost:5000/api/resources \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test\"; DROP TABLE resources; --",
    "description": "Test",
    "type": "pdf",
    "category": "1"
  }'
```

### Test 4.2: XSS Prevention
```bash
# Try XSS in title
curl -X POST http://localhost:5000/api/resources \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "<script>alert(\"XSS\")</script>",
    "description": "Test",
    "type": "pdf",
    "category": "1"
  }'

# Try XSS in description
curl -X POST http://localhost:5000/api/resources \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test",
    "description": "<img src=x onerror=\"alert(\"XSS\")\">",
    "type": "pdf",
    "category": "1"
  }'
```

### Test 4.3: NoSQL Injection Prevention
```bash
# Try NoSQL injection
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": {"$ne": null},
    "password": {"$ne": null}
  }'
```

## 5. Rate Limiting Testing

### Test 5.1: Login Rate Limiting
```bash
# Make 6 login attempts rapidly
for i in {1..6}; do
  curl -X POST http://localhost:5000/api/users/login \
    -H "Content-Type: application/json" \
    -d '{
      "email": "test@example.com",
      "password": "wrongpassword"
    }'
  echo "Attempt $i"
done
# 6th attempt should be rate limited
```

### Test 5.2: General API Rate Limiting
```bash
# Make 101 requests rapidly
for i in {1..101}; do
  curl -X GET http://localhost:5000/api/resources \
    -H "Authorization: Bearer $USER_TOKEN" &
done
wait
# 101st request should be rate limited
```

## 6. CORS Testing

### Test 6.1: CORS Headers
```bash
# Check CORS headers
curl -X OPTIONS http://localhost:5000/api/resources \
  -H "Origin: http://localhost:3000" \
  -H "Access-Control-Request-Method: GET" \
  -v

# Try from unauthorized origin
curl -X GET http://localhost:5000/api/resources \
  -H "Origin: http://malicious.com" \
  -v
```

## 7. Security Headers Testing

### Test 7.1: Check Security Headers
```bash
# Check all security headers
curl -I http://localhost:5000/api/resources

# Expected headers:
# X-Content-Type-Options: nosniff
# X-Frame-Options: DENY
# X-XSS-Protection: 1; mode=block
# Strict-Transport-Security: max-age=31536000
# Content-Security-Policy: ...
```

## 8. Audit Logging Testing

### Test 8.1: Check Audit Logs
```bash
# Login and check audit logs
curl -X GET http://localhost:5000/api/admin/audit-logs \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# Should show login attempt
# Should show resource upload
# Should show admin actions
```

## 9. Token Refresh Testing

### Test 9.1: Refresh Token
```bash
# Get initial tokens
RESPONSE=$(curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }')

ACCESS_TOKEN=$(echo $RESPONSE | jq -r '.data.token')
REFRESH_TOKEN=$(echo $RESPONSE | jq -r '.data.refreshToken')

# Use refresh token to get new access token
curl -X POST http://localhost:5000/api/users/refresh \
  -H "Authorization: Bearer $REFRESH_TOKEN"
```

## 10. Password Reset Testing

### Test 10.1: Password Reset Flow
```bash
# Request password reset
curl -X POST http://localhost:5000/api/users/forgot-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
  }'

# Check email for reset token (in development, check logs)
# Reset password with token
curl -X POST http://localhost:5000/api/users/reset-password/TOKEN \
  -H "Content-Type: application/json" \
  -d '{
    "password": "NewSecurePass123!"
  }'

# Login with new password
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "NewSecurePass123!"
  }'
```

## Security Checklist

- [ ] All passwords are hashed with bcrypt (12 rounds)
- [ ] JWT tokens expire after 15 minutes
- [ ] Refresh tokens expire after 7 days
- [ ] Account locks after 5 failed login attempts
- [ ] File uploads are validated and scanned
- [ ] All user input is sanitized
- [ ] SQL injection is prevented
- [ ] XSS attacks are prevented
- [ ] NoSQL injection is prevented
- [ ] Rate limiting is enforced
- [ ] CORS is restricted
- [ ] Security headers are set
- [ ] Audit logs are maintained
- [ ] Sensitive data is not exposed
- [ ] HTTPS is enforced in production
- [ ] Environment variables are used for secrets
- [ ] Error messages don't expose system details
- [ ] File permissions are correct
- [ ] Database connections are secure
- [ ] API endpoints are protected

## Reporting Security Issues

If you discover a security vulnerability, please email security@cybersecurity-platform.com with:
1. Description of the vulnerability
2. Steps to reproduce
3. Potential impact
4. Suggested fix (if any)

Do not publicly disclose the vulnerability until it has been fixed.
