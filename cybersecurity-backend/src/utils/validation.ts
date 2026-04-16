import { z } from 'zod';

// User validation schemas
export const userRegisterSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/, 
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
  role: z.enum(['ADMIN', 'MEMBER']).optional().default('MEMBER'),
});

export const userLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const userUpdateSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters')
    .optional(),
  isActive: z.boolean().optional(),
});

// Resource validation schemas
export const resourceCreateSchema = z.object({
  title: z.string()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title must be less than 200 characters'),
  description: z.string()
    .max(1000, 'Description must be less than 1000 characters')
    .optional(),
  type: z.enum(['VIDEO', 'PDF', 'CHEATSHEET', 'IMAGE']),
  category: z.string()
    .min(2, 'Category must be at least 2 characters')
    .max(100, 'Category must be less than 100 characters'),
  tags: z.array(z.string())
    .max(10, 'Maximum 10 tags allowed')
    .optional()
    .default([]),
  isPublished: z.boolean().optional().default(false),
  isProtected: z.boolean().optional().default(false),
});

export const resourceUpdateSchema = z.object({
  title: z.string()
    .min(3, 'Title must be at least 3 characters')
    .max(200, 'Title must be less than 200 characters')
    .optional(),
  description: z.string()
    .max(1000, 'Description must be less than 1000 characters')
    .optional(),
  category: z.string()
    .min(2, 'Category must be at least 2 characters')
    .max(100, 'Category must be less than 100 characters')
    .optional(),
  tags: z.array(z.string())
    .max(10, 'Maximum 10 tags allowed')
    .optional(),
  isPublished: z.boolean().optional(),
  isProtected: z.boolean().optional(),
});

// File upload validation
export const fileUploadSchema = z.object({
  fieldname: z.string(),
  originalname: z.string(),
  encoding: z.string(),
  mimetype: z.string(),
  size: z.number().positive('File size must be positive'),
  buffer: z.instanceof(Buffer),
});

// Pagination and filter schemas
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
  sortBy: z.string().optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export const resourceFilterSchema = paginationSchema.extend({
  type: z.enum(['VIDEO', 'PDF', 'CHEATSHEET', 'IMAGE']).optional(),
  category: z.string().optional(),
  tags: z.string().optional(), // Comma-separated tags
  isPublished: z.coerce.boolean().optional(),
  search: z.string().optional(),
});

// Query parameter validation
export const idParamSchema = z.object({
  id: z.string().uuid('Invalid ID format'),
});

// Export types
export type UserRegisterInput = z.infer<typeof userRegisterSchema>;
export type UserLoginInput = z.infer<typeof userLoginSchema>;
export type UserUpdateInput = z.infer<typeof userUpdateSchema>;
export type ResourceCreateInput = z.infer<typeof resourceCreateSchema>;
export type ResourceUpdateInput = z.infer<typeof resourceUpdateSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
export type ResourceFilterInput = z.infer<typeof resourceFilterSchema>;