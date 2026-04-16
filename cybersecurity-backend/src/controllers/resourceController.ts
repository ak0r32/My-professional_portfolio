import { Request, Response } from 'express';
import { ResourceService } from '../services/resourceService';
import { IApiResponse } from '../types';
import { uploadFile, deleteFile } from '../utils/fileUpload';
import { resourceCreateSchema } from '../utils/validation';

export class ResourceController {
  // Create new resource
  static async createResource(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        const response: IApiResponse = {
          success: false,
          message: 'Authentication required',
          error: 'User not authenticated',
        };
        res.status(401).json(response);
        return;
      }

      // Validate request body
      const validatedData = resourceCreateSchema.parse(req.body);

      // Check if file was uploaded
      if (!req.file) {
        const response: IApiResponse = {
          success: false,
          message: 'File required',
          error: 'No file uploaded',
        };
        res.status(400).json(response);
        return;
      }

      // Upload file to storage
      const fileInfo = await uploadFile(req.file, validatedData.type);

      // Create resource in database
      const result = await ResourceService.createResource(
        validatedData,
        req.user.userId,
        fileInfo
      );

      res.status(result.success ? 201 : 400).json(result);
    } catch (error) {
      const response: IApiResponse = {
        success: false,
        message: 'Failed to create resource',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
      res.status(500).json(response);
    }
  }

  // Get resource by ID
  static async getResource(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const result = await ResourceService.getResourceById(id, userId);
      res.status(result.success ? 200 : 404).json(result);
    } catch (error) {
      const response: IApiResponse = {
        success: false,
        message: 'Failed to get resource',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
      res.status(500).json(response);
    }
  }

  // Update resource
  static async updateResource(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        const response: IApiResponse = {
          success: false,
          message: 'Authentication required',
          error: 'User not authenticated',
        };
        res.status(401).json(response);
        return;
      }

      const { id } = req.params;
      const result = await ResourceService.updateResource(id, req.body, req.user.userId);
      res.status(result.success ? 200 : 400).json(result);
    } catch (error) {
      const response: IApiResponse = {
        success: false,
        message: 'Failed to update resource',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
      res.status(500).json(response);
    }
  }

  // Delete resource
  static async deleteResource(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        const response: IApiResponse = {
          success: false,
          message: 'Authentication required',
          error: 'User not authenticated',
        };
        res.status(401).json(response);
        return;
      }

      const { id } = req.params;
      const result = await ResourceService.deleteResource(id, req.user.userId);

      if (result.success) {
        // Delete file from storage
        // Note: In production, you might want to get the file URL from the resource first
        // await deleteFile(fileUrl);
      }

      res.status(result.success ? 200 : 400).json(result);
    } catch (error) {
      const response: IApiResponse = {
        success: false,
        message: 'Failed to delete resource',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
      res.status(500).json(response);
    }
  }

  // Get all resources with filtering
  static async getResources(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const filters = {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 20,
        sortBy: (req.query.sortBy as string) || 'createdAt',
        sortOrder: (req.query.sortOrder as string) === 'asc' ? 'asc' : 'desc',
        type: req.query.type as any,
        category: req.query.category as string,
        tags: req.query.tags as string,
        isPublished: req.query.isPublished ? req.query.isPublished === 'true' : undefined,
        search: req.query.search as string,
      };

      const result = await ResourceService.getResources(filters, userId);
      res.status(200).json(result);
    } catch (error) {
      const response: IApiResponse = {
        success: false,
        message: 'Failed to get resources',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
      res.status(500).json(response);
    }
  }

  // Download resource
  static async downloadResource(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      // Get resource details
      const resourceResult = await ResourceService.getResourceById(id, userId);

      if (!resourceResult.success || !resourceResult.data) {
        res.status(resourceResult.success ? 404 : 400).json(resourceResult);
        return;
      }

      const resource = resourceResult.data;

      // Increment download count
      await ResourceService.incrementDownloadCount(id, userId, {
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        // country: req.headers['cf-ipcountry'] // If using Cloudflare
      });

      // Serve file for download
      // In production, you would serve the file from storage
      // For now, we'll redirect to the file URL
      res.redirect(resource.fileUrl);
    } catch (error) {
      const response: IApiResponse = {
        success: false,
        message: 'Failed to download resource',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
      res.status(500).json(response);
    }
  }

  // Get resource statistics
  static async getStatistics(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      const result = await ResourceService.getResourceStatistics(userId);
      res.status(200).json(result);
    } catch (error) {
      const response: IApiResponse = {
        success: false,
        message: 'Failed to get statistics',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
      res.status(500).json(response);
    }
  }
}