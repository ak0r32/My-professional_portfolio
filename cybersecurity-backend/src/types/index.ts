// User types
export interface IUser {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'MEMBER';
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserCreate {
  email: string;
  name: string;
  password: string;
  role?: 'ADMIN' | 'MEMBER';
}

export interface IUserUpdate {
  name?: string;
  isActive?: boolean;
  lastLogin?: Date;
}

export interface IUserLogin {
  email: string;
  password: string;
}

export interface IUserResponse {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'MEMBER';
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Resource types
export interface IResource {
  id: string;
  title: string;
  description?: string;
  type: 'VIDEO' | 'PDF' | 'CHEATSHEET' | 'IMAGE';
  fileUrl: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  category: string;
  tags: string[];
  downloadCount: number;
  isPublished: boolean;
  isProtected: boolean;
  uploadedById: string;
  uploadedBy?: IUser;
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
}

export interface IResourceCreate {
  title: string;
  description?: string;
  type: 'VIDEO' | 'PDF' | 'CHEATSHEET' | 'IMAGE';
  category: string;
  tags?: string[];
  isPublished?: boolean;
  isProtected?: boolean;
}

export interface IResourceCreateWithFile extends IResourceCreate {
  fileUrl: string;
  fileName: string;
  fileSize: number;
  fileType: string;
}

export interface IResourceUpdate {
  title?: string;
  description?: string;
  category?: string;
  tags?: string[];
  isPublished?: boolean;
  isProtected?: boolean;
}

// Authentication
export interface IAuthTokens {
  accessToken: string;
  refreshToken: string;
  user: IUserResponse;
}

export interface IJWTPayload {
  userId: string;
  email: string;
  role: 'ADMIN' | 'MEMBER';
  iat?: number;
  exp?: number;
}

// File upload
export interface IFileUpload {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

// API Response types
export interface IApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Pagination
export interface IPagination {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface IResourceFilter extends IPagination {
  type?: 'VIDEO' | 'PDF' | 'CHEATSHEET' | 'IMAGE';
  category?: string;
  tags?: string[];
  isPublished?: boolean;
  search?: string;
}

// Audit Log
export interface IAuditLog {
  id: string;
  userId?: string;
  userEmail?: string;
  userRole?: 'ADMIN' | 'MEMBER';
  action: string;
  entityType: string;
  entityId?: string;
  details?: any;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

// Environment variables
export interface IEnv {
  NODE_ENV: string;
  PORT: number;
  DATABASE_URL: string;
  JWT_SECRET: string;
  JWT_REFRESH_SECRET: string;
  ACCESS_TOKEN_EXPIRY: string;
  REFRESH_TOKEN_EXPIRY: string;
  CORS_ORIGIN: string;
  UPLOAD_PATH: string;
  MAX_FILE_SIZE: number;
  RATE_LIMIT_WINDOW_MS: number;
  RATE_LIMIT_MAX_REQUESTS: number;
}

// Express Request with user
declare global {
  namespace Express {
    interface Request {
      user?: IJWTPayload;
    }
  }
}