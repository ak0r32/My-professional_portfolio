# Security Architecture Overview

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (React)                            │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ • Secure Cookie Storage (HttpOnly)                       │   │
│  │ • Token Auto-Refresh                                     │   │
│  │ • Route Protection                                       │   │
│  │ • CSP Headers                                            │   │
│  │ • XSS Protection                                         │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓ HTTPS
┌─────────────────────────────────────────────────────────────────┐
│                    REVERSE PROXY (Nginx)                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ • SSL/TLS Termination                                    │   │
│  │ • HSTS Headers                                           │   │
│  │ • Load Balancing                                         │   │
│  │ • Request Logging                                        │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    API SERVER (Express)                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ SECURITY MIDDLEWARE STACK                                │   │
│  │ ┌────────────────────────────────────────────────────┐   │   │
│  │ │ 1. Helmet - Security Headers                       │   │   │
│  │ │ 2. CORS - Origin Validation                        │   │   │
│  │ │ 3. Rate Limiting - DDoS Protection                 │   │   │
│  │ │ 4. Body Parser - Size Limits                       │   │   │
│  │ │ 5. Sanitization - NoSQL Injection Prevention       │   │   │
│  │ │ 6. XSS Protection - Input Cleaning                 │   │   │
│  │ │ 7. HPP - Parameter Pollution Prevention            │   │   │
│  │ │ 8. Input Validation - Schema Validation            │   │   │
│  │ │ 9. Authentication - JWT Verification               │   │   │
│  │ │ 10. Authorization - RBAC Enforcement               │   │   │
│  │ └────────────────────────────────────────────────────┘   │   │
│  │                                                            │   │
│  │ ROUTE HANDLERS                                             │   │
│  │ ┌────────────────────────────────────────────────────┐   │   │
│  │ │ • User Routes (Auth, Profile, Password)            │   │   │
│  │ │ • Resource Routes (CRUD, Download)                 │   │   │
│  │ │ • Admin Routes (User Management, Audit Logs)       │   │   │
│  │ │ • File Upload Routes (Validation, Scanning)        │   │   │
│  │ └────────────────────────────────────────────────────┘   │   │
│  │                                                            │   │
│  │ AUDIT LOGGING                                              │   │
│  │ ┌────────────────────────────────────────────────────┐   │   │
│  │ │ • Login Attempts                                   │   │   │
│  │ │ • Resource Access                                  │   │   │
│  │ │ • Admin Actions                                    │   │   │
│  │ │ • Security Events                                  │   │   │
│  │ └────────────────────────────────────────────────────┘   │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    DATABASE (MongoDB)                            │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ • Users (Hashed Passwords)                              │   │
│  │ • Resources (Metadata)                                  │   │
│  │ • Audit Logs (90-day TTL)                               │   │
│  │ • Categories                                            │   │
│  │ • Authentication: Required                              │   │
│  │ • Encryption: SSL/TLS                                   │   │
│  │ • Backups: Automated Daily                              │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                  FILE STORAGE (Cloud/Local)                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ • UUID-based Filenames                                  │   │
│  │ • User-specific Directories                             │   │
│  │ • Restricted Permissions                                │   │
│  │ • Malware Scanning                                      │   │
│  │ • Signed URLs for Download                              │   │
│  │ • Access Logging                                        │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## Authentication Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER LOGIN FLOW                               │
└─────────────────────────────────────────────────────────────────┘

1. USER SUBMITS CREDENTIALS
   ├─ Email: user@example.com
   └─ Password: SecurePass123!

2. SERVER VALIDATION
   ├─ Check email format
   ├─ Check password not empty
   ├─ Rate limit check (5 attempts/15 min)
   └─ Account lockout check

3. DATABASE LOOKUP
   ├─ Find user by email
   ├─ Check if account is active
   ├─ Check if account is locked
   └─ Retrieve hashed password

4. PASSWORD VERIFICATION
   ├─ Compare with bcrypt (timing-attack resistant)
   ├─ If invalid: increment failed attempts
   ├─ If 5 failed: lock account for 30 minutes
   └─ If valid: reset failed attempts

5. TOKEN GENERATION
   ├─ Create access token (15 min expiry)
   ├─ Create refresh token (7 day expiry)
   ├─ Sign with HS256 algorithm
   └─ Include user ID and role

6. COOKIE SETTING
   ├─ Set access_token (HttpOnly, Secure, SameSite=Strict)
   ├─ Set refresh_token (HttpOnly, Secure, SameSite=Strict)
   └─ Set expiration times

7. AUDIT LOGGING
   ├─ Log successful login
   ├─ Record IP address
   ├─ Record user agent
   └─ Record timestamp

8. RESPONSE TO CLIENT
   ├─ Return user data (no password)
   ├─ Return success message
   └─ Cookies set in response headers
```

## Authorization Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                  RESOURCE ACCESS FLOW                            │
└─────────────────────────────────────────────────────────────────┘

1. CLIENT REQUEST
   ├─ GET /api/resources/123
   ├─ Cookie: access_token=...
   └─ Header: Authorization: Bearer ...

2. MIDDLEWARE CHAIN
   ├─ Helmet: Add security headers
   ├─ CORS: Validate origin
   ├─ Rate Limit: Check request count
   ├─ Body Parser: Parse request
   ├─ Sanitization: Clean input
   ├─ XSS Protection: Remove scripts
   ├─ Input Validation: Validate schema
   └─ Authentication: Verify JWT

3. AUTHENTICATION
   ├─ Extract token from cookie or header
   ├─ Verify JWT signature
   ├─ Check token expiration
   ├─ Validate token payload
   ├─ Check user exists and is active
   └─ Add user to request object

4. AUTHORIZATION
   ├─ Check user role
   ├─ Check resource permissions
   ├─ Check resource ownership (if needed)
   └─ Allow or deny access

5. RESOURCE ACCESS
   ├─ Query database
   ├─ Check resource exists
   ├─ Check resource is published (if not admin)
   └─ Return resource data

6. AUDIT LOGGING
   ├─ Log resource access
   ├─ Record user ID
   ├─ Record IP address
   └─ Record timestamp

7. RESPONSE
   ├─ Return resource data
   ├─ Include security headers
   └─ Set cache headers
```

## File Upload Security Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                  FILE UPLOAD FLOW                                │
└─────────────────────────────────────────────────────────────────┘

1. CLIENT UPLOAD
   ├─ Select file
   ├─ Fill form data
   └─ Submit multipart/form-data

2. RATE LIMITING
   ├─ Check upload limit (10/15 min)
   ├─ Check user quota
   └─ Allow or reject

3. AUTHENTICATION
   ├─ Verify JWT token
   ├─ Check user is admin
   └─ Verify user is active

4. FILE VALIDATION
   ├─ Check MIME type (whitelist)
   ├─ Check file extension
   ├─ Check file size (<50MB)
   ├─ Check filename length
   ├─ Check for path traversal
   └─ Reject if invalid

5. FILE STORAGE
   ├─ Generate UUID filename
   ├─ Create user directory
   ├─ Save file to disk
   └─ Set restricted permissions

6. MALWARE SCANNING
   ├─ Scan file for malware
   ├─ Check for suspicious patterns
   ├─ Delete if infected
   └─ Log security event

7. DATABASE STORAGE
   ├─ Create resource record
   ├─ Store file metadata
   ├─ Store file path
   ├─ Store file size
   └─ Store MIME type

8. AUDIT LOGGING
   ├─ Log file upload
   ├─ Record filename
   ├─ Record file size
   ├─ Record user ID
   └─ Record timestamp

9. RESPONSE
   ├─ Return success message
   ├─ Return resource ID
   └─ Return file URL
```

## Security Incident Response

```
┌─────────────────────────────────────────────────────────────────┐
│              SECURITY INCIDENT RESPONSE                          │
└─────────────────────────────────────────────────────────────────┘

DETECTION
├─ Audit log monitoring
├─ Rate limit alerts
├─ Failed login alerts
├─ Malware detection
├─ Suspicious activity alerts
└─ Performance monitoring

RESPONSE
├─ Isolate affected systems
├─ Preserve evidence
├─ Notify security team
├─ Disable compromised accounts
├─ Revoke compromised tokens
└─ Enable enhanced logging

INVESTIGATION
├─ Review audit logs
├─ Analyze attack patterns
├─ Identify affected users
├─ Determine root cause
├─ Assess impact
└─ Document findings

REMEDIATION
├─ Patch vulnerabilities
├─ Reset compromised passwords
├─ Revoke compromised tokens
├─ Update security rules
├─ Restore from backups if needed
└─ Verify system integrity

NOTIFICATION
├─ Notify affected users
├─ Provide guidance
├─ Offer password reset
├─ Monitor for fraud
└─ Follow up

POST-INCIDENT
├─ Root cause analysis
├─ Implement preventive measures
├─ Update security procedures
├─ Conduct security training
├─ Document lessons learned
└─ Schedule follow-up audit
```

## Security Monitoring

```
┌─────────────────────────────────────────────────────────────────┐
│              SECURITY MONITORING DASHBOARD                       │
└─────────────────────────────────────────────────────────────────┘

REAL-TIME ALERTS
├─ Failed login attempts (>5 in 15 min)
├─ Rate limit exceeded
├─ Malware detected
├─ Invalid token attempts
├─ Suspicious file uploads
├─ Admin actions
└─ Database errors

METRICS
├─ Login success rate
├─ Failed login attempts
├─ File upload volume
├─ API response time
├─ Error rate
├─ Active sessions
└─ Audit log entries

LOGS
├─ Application logs
├─ Security logs
├─ Audit logs
├─ Database logs
├─ File upload logs
└─ Error logs

REPORTS
├─ Daily security summary
├─ Weekly audit report
├─ Monthly security review
├─ Quarterly compliance report
└─ Annual security assessment
```

## Deployment Security Checklist

```
┌─────────────────────────────────────────────────────────────────┐
│            DEPLOYMENT SECURITY CHECKLIST                         │
└─────────────────────────────────────────────────────────────────┘

PRE-DEPLOYMENT
☐ Generate strong JWT secrets
☐ Configure environment variables
☐ Set NODE_ENV=production
☐ Enable HTTPS/SSL
☐ Configure database authentication
☐ Set up email service
☐ Configure cloud storage
☐ Set up monitoring
☐ Configure backups
☐ Review security headers

DEPLOYMENT
☐ Install dependencies (production only)
☐ Build frontend
☐ Start application with PM2
☐ Configure reverse proxy
☐ Set up firewall rules
☐ Enable log rotation
☐ Configure monitoring alerts
☐ Test all endpoints
☐ Verify security headers
☐ Test rate limiting

POST-DEPLOYMENT
☐ Verify HTTPS works
☐ Check security headers
☐ Test authentication
☐ Test authorization
☐ Test file upload
☐ Test rate limiting
☐ Review audit logs
☐ Monitor performance
☐ Set up alerts
☐ Document procedures

ONGOING
☐ Monitor audit logs daily
☐ Review security alerts
☐ Update dependencies monthly
☐ Run security audit quarterly
☐ Conduct penetration testing annually
☐ Review access logs
☐ Test backup restoration
☐ Update security procedures
☐ Conduct security training
☐ Review compliance status
```

## Security Best Practices

1. **Defense in Depth**: Multiple layers of security
2. **Least Privilege**: Users have minimum required permissions
3. **Fail Secure**: Deny by default, allow explicitly
4. **Separation of Concerns**: Security logic separated
5. **Secure by Default**: Security enabled by default
6. **Keep It Simple**: Simple code is easier to secure
7. **Assume Breach**: Design for compromise
8. **Monitor Everything**: Log all security events
9. **Respond Quickly**: Fast incident response
10. **Continuous Improvement**: Regular security reviews

## References

- OWASP Top 10: https://owasp.org/www-project-top-ten/
- Node.js Security: https://nodejs.org/en/docs/guides/security/
- Express Security: https://expressjs.com/en/advanced/best-practice-security.html
- MongoDB Security: https://docs.mongodb.com/manual/security/
- JWT Best Practices: https://tools.ietf.org/html/rfc8725
- NIST Cybersecurity Framework: https://www.nist.gov/cyberframework
