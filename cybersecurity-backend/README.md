# Cybersecurity Training Platform - Backend

A production-ready backend system for a cybersecurity training platform built with Node.js, Express, TypeScript, PostgreSQL, and Prisma ORM.

## Features

- 🔐 **JWT Authentication** with HTTP-only cookies
- 👥 **Role-Based Access Control** (ADMIN, MEMBER)
- 📁 **Secure File Upload** with Multer
- 🛡️ **Security Best Practices** (Helmet, CORS, Rate Limiting)
- 📊 **Audit Logging** for all actions
- 🗄️ **PostgreSQL Database** with Prisma ORM
- ✅ **Input Validation** with Zod
- 🚀 **TypeScript** for type safety
- 📈 **Resource Management** (Videos, PDFs, Cheat Sheets)

## Tech Stack

- **Runtime**: Node.js (>= 18.0.0)
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with bcrypt password hashing
- **File Upload**: Multer with security validation
- **Validation**: Zod schema validation
- **Security**: Helmet, CORS, Rate Limiting
- **Logging**: Custom audit logging

## Prerequisites

- Node.js (>= 18.0.0)
- PostgreSQL (>= 12.0)
- npm or yarn

## Quick Start

### For Windows Users (PowerShell Restrictions)
If you get "prisma is not recognized" errors, use **Command Prompt** instead of PowerShell, or use the batch file:

1. **Open Command Prompt** (Win + R, type `cmd`, press Enter)
2. **Navigate to the backend directory**
3. **Run the setup batch file**:
   ```cmd
   setup.bat
   ```
4. **Or run commands manually**:
   ```cmd
   npm install
   npx prisma generate
   copy .env.example .env
   # Edit .env file with your configuration
   npx prisma migrate dev --name init
   npx tsx prisma/seed.ts
   npm run dev
   ```

### Standard Setup (Linux/Mac/PowerShell without restrictions)

#### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd cybersecurity-backend

# Install dependencies
npm install
```

#### 2. Environment Setup

```bash
# Copy environment example
cp .env.example .env

# Edit .env file with your configuration
# Update DATABASE_URL, JWT secrets, etc.
```

#### 3. Database Setup

```bash
# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Seed database with admin user
npm run prisma:seed
```

#### 4. Start Development Server

```bash
# Start development server
npm run dev

# Server will run on http://localhost:5000
```

## Project Structure

```
cybersecurity-backend/
├── src/
│   ├── config/          # Configuration files
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Express middleware
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── types/          # TypeScript types
│   ├── utils/          # Utility functions
│   └── server.ts       # Entry point
├── prisma/
│   ├── schema.prisma   # Database schema
│   └── seed.ts        # Database seed
├── uploads/           # File upload directory
├── .env.example       # Environment variables template
├── package.json       # Dependencies and scripts
└── README.md         # This file
```

## API Documentation

### Authentication

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "name": "John Doe",
  "password": "SecurePass123!",
  "role": "MEMBER"  # Optional, defaults to MEMBER
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer <token>
```

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

### Resources (Admin Only)

#### Upload Resource
```http
POST /api/resources
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <file>
title: "Resource Title"
description: "Resource Description"
type: "VIDEO" | "PDF" | "CHEATSHEET" | "IMAGE"
category: "Category Name"
tags: ["tag1", "tag2"]  # Optional
isPublished: true       # Optional, defaults to false
isProtected: false      # Optional, defaults to false
```

#### Get All Resources
```http
GET /api/resources
Authorization: Bearer <token>  # Optional for public resources

# Query parameters:
# ?page=1&limit=20&type=PDF&category=Security&search=linux
```

#### Get Resource by ID
```http
GET /api/resources/:id
Authorization: Bearer <token>  # Required for protected resources
```

#### Download Resource
```http
GET /api/resources/:id/download
Authorization: Bearer <token>  # Required for protected resources
```

#### Update Resource
```http
PUT /api/resources/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Title",
  "isPublished": true
}
```

#### Delete Resource
```http
DELETE /api/resources/:id
Authorization: Bearer <token>
```

### Health Check
```http
GET /health
```

## Database Schema

### User Model
- `id`: UUID (Primary Key)
- `email`: String (Unique)
- `name`: String
- `passwordHash`: String
- `role`: Enum (ADMIN, MEMBER)
- `isActive`: Boolean
- `lastLogin`: DateTime
- `refreshToken`: String (Optional)
- `refreshTokenExpiry`: DateTime (Optional)

### Resource Model
- `id`: UUID (Primary Key)
- `title`: String
- `description`: String (Optional)
- `type`: Enum (VIDEO, PDF, CHEATSHEET, IMAGE)
- `fileUrl`: String (Unique)
- `fileName`: String
- `fileSize`: Integer (bytes)
- `fileType`: String (MIME type)
- `category`: String
- `tags`: String[]
- `downloadCount`: Integer
- `isPublished`: Boolean
- `isProtected`: Boolean
- `uploadedById`: String (Foreign Key to User)

### Audit Log Model
- `id`: UUID (Primary Key)
- `userId`: String (Optional)
- `userEmail`: String (Optional)
- `userRole`: Enum (Optional)
- `action`: String
- `entityType`: String
- `entityId`: String (Optional)
- `details`: JSON (Optional)
- `ipAddress`: String (Optional)
- `userAgent`: String (Optional)

### Download Log Model
- `id`: UUID (Primary Key)
- `resourceId`: String (Foreign Key to Resource)
- `userId`: String (Optional, Foreign Key to User)
- `ipAddress`: String (Optional)
- `userAgent`: String (Optional)
- `country`: String (Optional)

## Security Features

### 1. Authentication & Authorization
- JWT tokens stored in HTTP-only cookies
- Role-based access control (RBAC)
- Password hashing with bcrypt
- Token expiration and refresh mechanism

### 2. Input Validation
- Zod schema validation for all inputs
- File type and size validation
- SQL injection prevention with Prisma
- XSS protection with proper escaping

### 3. File Upload Security
- File type whitelisting
- File size limits (50MB max)
- Virus scanning integration point
- Secure file naming and storage

### 4. Network Security
- Helmet.js for security headers
- CORS configuration
- Rate limiting (100 requests/15 min)
- IP address logging

### 5. Data Protection
- Audit logging for all actions
- Download tracking
- Secure password requirements
- Environment variable validation

## Deployment

### 1. Production Build
```bash
# Build TypeScript
npm run build

# Start production server
npm start
```

### 2. Environment Variables (Production)
```env
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://user:password@host:5432/database
JWT_SECRET=your-32-character-secret-key-here
JWT_REFRESH_SECRET=your-32-character-refresh-secret-here
CORS_ORIGIN=https://your-frontend-domain.com
# ... other variables
```

### 3. Database Migration (Production)
```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npx prisma migrate deploy

# Seed database (optional)
npm run prisma:seed
```

### 4. Process Management
```bash
# Using PM2
pm2 start dist/server.js --name cybersecurity-backend

# Using Docker
docker build -t cybersecurity-backend .
docker run -p 5000:5000 cybersecurity-backend
```

## Development

### Scripts
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:seed` - Seed database
- `npm run prisma:studio` - Open Prisma Studio
- `npm run lint` - Run ESLint
- `npm test` - Run tests

### Testing
```bash
# Run tests
npm test

# Run tests with coverage
npm test -- --coverage
```

### Linting
```bash
# Check code style
npm run lint

# Auto-fix linting issues
npm run lint -- --fix
```

## Frontend Integration

### 1. Authentication Flow
1. User registers/login via `/api/auth/register` or `/api/auth/login`
2. Server sets HTTP-only cookies with JWT tokens
3. Frontend includes cookies automatically in subsequent requests
4. Protected routes check for valid authentication

### 2. File Upload Example (Frontend)
```javascript
const formData = new FormData();
formData.append('file', file);
formData.append('title', 'Linux Security Guide');
formData.append('type', 'PDF');
formData.append('category', 'Linux Security');

const response = await fetch('/api/resources', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
  },
  body: formData,
  credentials: 'include', // Important for cookies
});
```

### 3. Error Handling
All API responses follow this format:
```json
{
  "success": true|false,
  "message": "Descriptive message",
  "data": {}, // Optional success data
  "error": "Error message" // Optional error details
}
```

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check DATABASE_URL in .env
   - Ensure PostgreSQL is running
   - Verify network connectivity

2. **JWT Token Issues**
   - Check JWT_SECRET and JWT_REFRESH_SECRET
   - Verify token expiration times
   - Ensure cookies are being sent

3. **File Upload Fails**
   - Check file size (max 50MB)
   - Verify allowed file types
   - Ensure upload directory permissions

4. **CORS Errors**
   - Check CORS_ORIGIN in .env
   - Verify frontend URL is included
   - Ensure credentials are included in requests

### Logs
- Development: Console logs with request/response details
- Production: Consider using a logging service (Winston, Pino)
- Audit logs: Stored in database for security monitoring

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review API documentation
3. Create a GitHub issue

---

**Built with security in mind for cybersecurity professionals** 🔒