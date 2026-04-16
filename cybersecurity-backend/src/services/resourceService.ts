import prisma from '../config/database';
import { 
  IResourceCreate, 
  IResourceUpdate, 
  IResourceFilter,
  IResource,
  IApiResponse 
} from '../types';
import { 
  resourceCreateSchema, 
  resourceUpdateSchema, 
  resourceFilterSchema 
} from '../utils/validation';
import { generateFileUrl, getFileCategory } from '../utils/fileUpload';

export class ResourceService {
  // Create a new resource
  static async createResource(
    resourceData: IResourceCreate,
    uploadedById: string,
    fileInfo: { fileName: string; fileSize: number; fileType: string; fileUrl: string }
  ): Promise<IApiResponse<IResource>> {
    try {
      // Validate input
      const validatedData = resourceCreateSchema.parse(resourceData);

      // Create resource
      const resource = await prisma.resource.create({
        data: {
          ...validatedData,
          ...fileInfo,
          uploadedById,
          tags: validatedData.tags || [],
        },
        include: {
          uploadedBy: {
            select: {
              id: true,
              email: true,
              name: true,
              role: true,
            },
          },
        },
      });

      // Create audit log
      await prisma.auditLog.create({
        data: {
          userId: uploadedById,
          action: 'CREATE',
          entityType: 'RESOURCE',
          entityId: resource.id,
          details: JSON.stringify({
            title: resource.title,
            type: resource.type,
            category: resource.category,
          }), // Convert to string for SQLite
        },
      });

      return {
        success: true,
        message: 'Resource created successfully',
        data: resource,
      };
    } catch (error) {
      console.error('Error creating resource:', error);
      return {
        success: false,
        message: 'Failed to create resource',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Get resource by ID
  static async getResourceById(
    resourceId: string,
    userId?: string
  ): Promise<IApiResponse<IResource>> {
    try {
      const resource = await prisma.resource.findUnique({
        where: { id: resourceId },
        include: {
          uploadedBy: {
            select: {
              id: true,
              email: true,
              name: true,
              role: true,
            },
          },
        },
      });

      if (!resource) {
        return {
          success: false,
          message: 'Resource not found',
          error: 'Resource does not exist',
        };
      }

      // Check if resource is published
      if (!resource.isPublished) {
        // Only admins and the uploader can view unpublished resources
        const user = userId ? await prisma.user.findUnique({
          where: { id: userId },
          select: { role: true, id: true },
        }) : null;

        const canView = user && (
          user.role === 'ADMIN' || 
          user.id === resource.uploadedById
        );

        if (!canView) {
          return {
            success: false,
            message: 'Access denied',
            error: 'This resource is not published',
          };
        }
      }

      return {
        success: true,
        message: 'Resource retrieved successfully',
        data: resource,
      };
    } catch (error) {
      console.error('Error getting resource:', error);
      return {
        success: false,
        message: 'Failed to retrieve resource',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Update resource
  static async updateResource(
    resourceId: string,
    updateData: IResourceUpdate,
    userId: string
  ): Promise<IApiResponse<IResource>> {
    try {
      // Validate input
      const validatedData = resourceUpdateSchema.parse(updateData);

      // Check if resource exists
      const existingResource = await prisma.resource.findUnique({
        where: { id: resourceId },
        include: {
          uploadedBy: {
            select: { id: true },
          },
        },
      });

      if (!existingResource) {
        return {
          success: false,
          message: 'Resource not found',
          error: 'Resource does not exist',
        };
      }

      // Check permissions
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { role: true },
      });

      const canUpdate = user && (
        user.role === 'ADMIN' || 
        userId === existingResource.uploadedById
      );

      if (!canUpdate) {
        return {
          success: false,
          message: 'Access denied',
          error: 'You do not have permission to update this resource',
        };
      }

      // Update resource
      const resource = await prisma.resource.update({
        where: { id: resourceId },
        data: {
          ...validatedData,
          // Only update publishedAt if isPublished is being set to true
          publishedAt: validatedData.isPublished === true 
            ? (existingResource.publishedAt || new Date())
            : existingResource.publishedAt,
        },
        include: {
          uploadedBy: {
            select: {
              id: true,
              email: true,
              name: true,
              role: true,
            },
          },
        },
      });

      // Create audit log
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'UPDATE',
          entityType: 'RESOURCE',
          entityId: resource.id,
          details: JSON.stringify({ updates: validatedData }), // Convert to string for SQLite
        },
      });

      return {
        success: true,
        message: 'Resource updated successfully',
        data: resource,
      };
    } catch (error) {
      console.error('Error updating resource:', error);
      return {
        success: false,
        message: 'Failed to update resource',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Delete resource
  static async deleteResource(
    resourceId: string,
    userId: string
  ): Promise<IApiResponse> {
    try {
      // Check if resource exists
      const existingResource = await prisma.resource.findUnique({
        where: { id: resourceId },
        include: {
          uploadedBy: {
            select: { id: true },
          },
        },
      });

      if (!existingResource) {
        return {
          success: false,
          message: 'Resource not found',
          error: 'Resource does not exist',
        };
      }

      // Check permissions
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { role: true },
      });

      const canDelete = user && (
        user.role === 'ADMIN' || 
        userId === existingResource.uploadedById
      );

      if (!canDelete) {
        return {
          success: false,
          message: 'Access denied',
          error: 'You do not have permission to delete this resource',
        };
      }

      // Delete resource
      await prisma.resource.delete({
        where: { id: resourceId },
      });

      // Create audit log
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'DELETE',
          entityType: 'RESOURCE',
          entityId: resourceId,
          details: JSON.stringify({ title: existingResource.title }), // Convert to string for SQLite
        },
      });

      return {
        success: true,
        message: 'Resource deleted successfully',
      };
    } catch (error) {
      console.error('Error deleting resource:', error);
      return {
        success: false,
        message: 'Failed to delete resource',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Get all resources with filtering
  static async getResources(
    filters: IResourceFilter,
    userId?: string
  ): Promise<IApiResponse<IResource[]>> {
    try {
      // Validate filters
      const validatedFilters = resourceFilterSchema.parse(filters);
      const { page, limit, sortBy, sortOrder, ...filterData } = validatedFilters;
      const skip = (page - 1) * limit;

      // Build where clause
      const where: any = {};

      // Filter by type
      if (filterData.type) {
        where.type = filterData.type;
      }

      // Filter by category
      if (filterData.category) {
        where.category = { contains: filterData.category, mode: 'insensitive' };
      }

      // Filter by tags
      if (filterData.tags) {
        const tagsArray = filterData.tags.split(',').map(tag => tag.trim());
        where.tags = { hasSome: tagsArray };
      }

      // Filter by search term
      if (filterData.search) {
        where.OR = [
          { title: { contains: filterData.search, mode: 'insensitive' } },
          { description: { contains: filterData.search, mode: 'insensitive' } },
          { category: { contains: filterData.search, mode: 'insensitive' } },
        ];
      }

      // Filter by published status
      if (filterData.isPublished !== undefined) {
        where.isPublished = filterData.isPublished;
      } else {
        // Default to only published resources for non-admin users
        if (!userId) {
          where.isPublished = true;
        } else {
          const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { role: true },
          });
          
          if (!user || user.role !== 'ADMIN') {
            where.isPublished = true;
          }
        }
      }

      // Execute query
      const [resources, total] = await Promise.all([
        prisma.resource.findMany({
          where,
          skip,
          take: limit,
          include: {
            uploadedBy: {
              select: {
                id: true,
                email: true,
                name: true,
                role: true,
              },
            },
          },
          orderBy: { [sortBy]: sortOrder },
        }),
        prisma.resource.count({ where }),
      ]);

      return {
        success: true,
        message: 'Resources retrieved successfully',
        data: resources,
        meta: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      console.error('Error getting resources:', error);
      return {
        success: false,
        message: 'Failed to retrieve resources',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Increment download count
  static async incrementDownloadCount(
    resourceId: string,
    userId?: string,
    metadata?: { ipAddress?: string; userAgent?: string; country?: string }
  ): Promise<IApiResponse> {
    try {
      // Check if resource exists
      const resource = await prisma.resource.findUnique({
        where: { id: resourceId },
      });

      if (!resource) {
        return {
          success: false,
          message: 'Resource not found',
          error: 'Resource does not exist',
        };
      }

      // Check if resource is published
      if (!resource.isPublished) {
        return {
          success: false,
          message: 'Access denied',
          error: 'This resource is not published',
        };
      }

      // Check if resource is protected
      if (resource.isProtected && !userId) {
        return {
          success: false,
          message: 'Authentication required',
          error: 'This resource requires authentication to download',
        };
      }

      // Increment download count
      await prisma.resource.update({
        where: { id: resourceId },
        data: {
          downloadCount: { increment: 1 },
        },
      });

      // Create download log
      await prisma.downloadLog.create({
        data: {
          resourceId,
          userId,
          ipAddress: metadata?.ipAddress,
          userAgent: metadata?.userAgent,
          country: metadata?.country,
        },
      });

      // Create audit log
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'DOWNLOAD',
          entityType: 'RESOURCE',
          entityId: resourceId,
          details: JSON.stringify({
            title: resource.title,
            fileName: resource.fileName,
          }), // Convert to string for SQLite
        },
      });

      return {
        success: true,
        message: 'Download count incremented',
      };
    } catch (error) {
      console.error('Error incrementing download count:', error);
      return {
        success: false,
        message: 'Failed to track download',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // Get resource statistics
  static async getResourceStatistics(userId?: string): Promise<IApiResponse> {
    try {
      // Check if user is admin
      let isAdmin = false;
      if (userId) {
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { role: true },
        });
        isAdmin = user?.role === 'ADMIN';
      }

      // Build where clause based on user role
      const where: any = {};
      if (!isAdmin) {
        where.isPublished = true;
      }

      // Get statistics
      const [totalResources, totalDownloads, byType, byCategory] = await Promise.all([
        prisma.resource.count({ where }),
        prisma.resource.aggregate({
          where,
          _sum: { downloadCount: true },
        }),
        prisma.resource.groupBy({
          by: ['type'],
          where,
          _count: { _all: true },
          _sum: { downloadCount: true },
        }),
        prisma.resource.groupBy({
          by: ['category'],
          where,
          _count: { _all: true },
          take: 10,
          orderBy: { _count: { id: 'desc' } },
        }),
      ]);

      const statistics = {
        totalResources,
        totalDownloads: totalDownloads._sum.downloadCount || 0,
        byType: byType.map(item => ({
          type: item.type,
          count: item._count._all,
          downloads: item._sum.downloadCount || 0,
        })),
        topCategories: byCategory.map(item => ({
          category: item.category,
          count: item._count._all,
        })),
      };

      return {
        success: true,
        message: 'Statistics retrieved successfully',
        data: statistics,
      };
    } catch (error) {
      console.error('Error getting statistics:', error);
      return {
        success: false,
        message: 'Failed to retrieve statistics',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}