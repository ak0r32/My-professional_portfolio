import { z } from 'zod';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Environment variables schema
const envSchema = z.object({
  // Server
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  
  // Database
  DATABASE_URL: z.string().url('DATABASE_URL must be a valid URL'),
  
  // JWT
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  ACCESS_TOKEN_EXPIRY: z.string().default('15m'),
  REFRESH_TOKEN_EXPIRY: z.string().default('7d'),
  
  // CORS
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  
  // File Upload
  UPLOAD_PATH: z.string().default('./uploads'),
  MAX_FILE_SIZE: z.coerce.number().int().positive().default(52428800), // 50MB
  ALLOWED_VIDEO_TYPES: z.string().default('video/mp4,video/mov,video/avi,video/webm'),
  ALLOWED_PDF_TYPES: z.string().default('application/pdf'),
  ALLOWED_IMAGE_TYPES: z.string().default('image/jpeg,image/png,image/gif,image/webp'),
  
  // Security
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900000), // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(100),
  
  // Admin (for initial setup)
  ADMIN_EMAIL: z.string().email().default('admin@cybersecurity.dev'),
  ADMIN_PASSWORD: z.string().min(8).default('ChangeThisPassword123!'),
  
  // Email (SMTP)
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().optional(),
  SMTP_SECURE: z.string().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().email().default('noreply@cybersecurity.dev'),
  
  // Contact email
  CONTACT_EMAIL: z.string().email().default('kumaraniket59141@gmail.com'),
});

// Parse environment variables
const envParseResult = envSchema.safeParse(process.env);

if (!envParseResult.success) {
  console.error('❌ Invalid environment variables:');
  console.error(envParseResult.error.format());
  process.exit(1);
}

// Export validated environment variables
export const env = envParseResult.data;

// Helper functions
export const isProduction = env.NODE_ENV === 'production';
export const isDevelopment = env.NODE_ENV === 'development';
export const isTest = env.NODE_ENV === 'test';

// File upload configuration
export const fileUploadConfig = {
  maxSize: env.MAX_FILE_SIZE,
  uploadPath: env.UPLOAD_PATH,
  allowedTypes: {
    video: env.ALLOWED_VIDEO_TYPES.split(','),
    pdf: env.ALLOWED_PDF_TYPES.split(','),
    image: env.ALLOWED_IMAGE_TYPES.split(','),
  },
  getMimeTypeCategory: (mimeType: string): 'video' | 'pdf' | 'image' | 'other' => {
    if (env.ALLOWED_VIDEO_TYPES.includes(mimeType)) return 'video';
    if (env.ALLOWED_PDF_TYPES.includes(mimeType)) return 'pdf';
    if (env.ALLOWED_IMAGE_TYPES.includes(mimeType)) return 'image';
    return 'other';
  },
};

// Security configuration
export const securityConfig = {
  rateLimit: {
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX_REQUESTS,
  },
  cors: {
    origin: env.CORS_ORIGIN.split(','),
    credentials: true,
  },
};

// JWT configuration
export const jwtConfig = {
  secret: env.JWT_SECRET,
  refreshSecret: env.JWT_REFRESH_SECRET,
  accessTokenExpiry: env.ACCESS_TOKEN_EXPIRY,
  refreshTokenExpiry: env.REFRESH_TOKEN_EXPIRY,
  cookieOptions: {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  } as const,
};