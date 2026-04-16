# Security Quick Reference Guide

## Essential Commands

### Generate Secrets
```bash
# Generate JWT Secret
node -e "console.log('JWT_SECRET=' + require('crypto').randomBytes(64).toString('hex'))"

# Generate Refresh Secret
node -e "console.log('JWT_REFRESH_SECRET=' + require('crypto').randomBytes(64).toString('hex'))"

# Generate Session Secret
node -e "console.log('SESSION_SECRET=' + require('crypto').randomBytes(64).toString('hex'))"
```

### Install Dependencies
```bash
npm install
cd client && npm install
```

### Start Application
```bash
# Development
npm run dev

# Production
NODE_ENV=production npm start
```

### Run Security Tests
```bash
# See SECURITY_TESTING.md for detailed tests
npm test
```

## Environment Variables

```env
# Server
NODE_ENV=production
PORT=5000

# Database
MONGODB_URI=mongodb://user:pass@host:port/db

# JWT
JWT_SECRET=<64-byte-hex>
JWT_REFRESH_SECRET=<64-byte-hex>
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d

# Session
SESSION_SECRET=<64-byte-hex>

# CORS
ALLOWED_ORIGINS=https://yourdomain.com

# File Upload
MAX_FILE_SIZE=52428800
ALLOWED_FILE_TYPES=image/jpeg,image/png,application/pdf,video/mp4

# Password Policy
PASSWORD_MIN_LENGTH=8

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
AUTH_RATE_LIMIT_MAX=5
UPLOAD_RATE_LIMIT_MAX=10

# Email
EMAIL_SERVICE=gmail
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@yourdomain.com

# Cloud Storage (Optional)
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
AWS_REGION=us-east-1
AWS_BUCKET_NAME=your-bucket
```

## API Endpoints

### Authentication
```
POST   /api/users/register          - Register new user
POST   /api/users/login             - Login user
POST   /api/users/logout            - Logout user
POST   /api/users/refresh           - Refresh token
GET    /api/users/verify-email/:token - Verify email
POST   /api/users/forgot-password   - Request password reset
POST   /api/users/reset-password/:token - Reset password
```

### User Profile
```
GET    /api/users/profile           - Get current user
PUT    /api/users/profile           - Update profile
PUT    /api/users/change-password   - Change password
```

### Resources
```
GET    /api/resources               - Get all resources
GET    /api/resources/:id           - Get single resource
POST   /api/resources               - Create resource (admin)
PUT    /api/resources/:id           - Update resource (admin)
DELETE /api/resources/:id           - Delete resource (admin)
POST   /api/resources/:id/download-url - Get download URL
GET    /api/resources/download/:token - Download file
```

### Admin
```
GET    /api/users/admin/users       - Get all users
GET    /api/users/admin/users/:id   - Get user
PUT    /api/users/admin/users/:id/role - Change user role
PATCH  /api/users/admin/users/:id/active - Toggle user status
DELETE /api/users/admin/users/:id   - Delete user
GET    /api/resources/admin/all     - Get all resources
PATCH  /api/resources/:id/publish   - Toggle publish status
```

## Security Headers

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
Content-Security-Policy: default-src 'self'
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

## Password Requirements

- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one number (0-9)
- At least one special character (@$!%*?&)

Example: `SecurePass123!`

## Rate Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| Login | 5 attempts | 15 minutes |
| Upload | 10 uploads | 15 minutes |
| General API | 100 requests | 15 minutes |

## File Upload Limits

| Property | Value |
|----------|-------|
| Max Size | 50MB |
| Allowed Types | PDF, MP4, PNG, JPG, GIF |
| Max Files | 1 per request |

## Token Expiration

| Token | Expiration |
|-------|-----------|
| Access Token | 15 minutes |
| Refresh Token | 7 days |
| Email Verification | 24 hours |
| Password Reset | 1 hour |

## User Roles

| Role | Permissions |
|------|-------------|
| ADMIN | Upload, manage, delete resources; manage users |
| MEMBER | View premium resources; download files |
| VISITOR | View public resources only |

## Audit Log Events

### Authentication
- LOGIN_SUCCESS
- LOGIN_FAILED
- LOGOUT
- ACCOUNT_LOCKED
- PASSWORD_CHANGE

### Resources
- RESOURCE_UPLOAD
- RESOURCE_ACCESS
- RESOURCE_DOWNLOAD
- RESOURCE_DELETE
- RESOURCE_UPDATE

### Admin
- ADMIN_USER_CREATE
- ADMIN_USER_UPDATE
- ADMIN_USER_DELETE
- ADMIN_ROLE_CHANGE

### Security
- XSS_ATTEMPT
- SQL_INJECTION_ATTEMPT
- NOSQL_INJECTION_ATTEMPT
- PATH_TRAVERSAL_ATTEMPT
- RATE_LIMIT_EXCEEDED
- INVALID_TOKEN

## Troubleshooting

### Issue: "Too many login attempts"
**Solution**: Account is locked for 30 minutes. Try again later.

### Issue: "Invalid token"
**Solution**: Token has expired. Login again to get new token.

### Issue: "File type not allowed"
**Solution**: Only PDF, MP4, PNG, JPG, GIF files are allowed.

### Issue: "File size exceeds limit"
**Solution**: Maximum file size is 50MB.

### Issue: "Access denied"
**Solution**: You don't have permission for this action. Check your role.

### Issue: "CORS error"
**Solution**: Your origin is not allowed. Check ALLOWED_ORIGINS in .env.

## Security Checklist

- [ ] All secrets are strong (64+ bytes)
- [ ] HTTPS is enabled in production
- [ ] Database authentication is configured
- [ ] Email verification is enabled
- [ ] Rate limiting is active
- [ ] Audit logging is enabled
- [ ] Backups are configured
- [ ] Monitoring is set up
- [ ] Firewall is configured
- [ ] Security headers are set

## Useful Links

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security](https://nodejs.org/en/docs/guides/security/)
- [Express Security](https://expressjs.com/en/advanced/best-practice-security.html)
- [MongoDB Security](https://docs.mongodb.com/manual/security/)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

## Support

For security issues:
- Email: security@yourdomain.com
- Documentation: See SECURITY_IMPLEMENTATION.md
- Testing: See SECURITY_TESTING.md
- Deployment: See SECURITY_DEPLOYMENT.md
- Architecture: See SECURITY_ARCHITECTURE.md
