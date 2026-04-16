/**
 * Secure Resource Routes
 * Implements all security features for resource management
 */

const express = require('express');
const router = express.Router();
const Resource = require('../models/Resource');
const Category = require('../models/Category');

// Import security middleware
const { authenticate } = require('../middleware/authMiddleware');
const { requireAdmin, requireMember, requireOwnerOrAdmin } = require('../middleware/roleMiddleware');
const { auditMiddleware } = require('../middleware/auditLogger');
const { 
  upload, 
  handleUploadError, 
  scanUploadedFile,
  generateSignedUrl,
  secureDownload 
} = require('../middleware/fileUploadSecurity');

const { 
  commonRules, 
  resourceRules, 
  validateRequest 
} = require('../middleware/inputValidation');

// ============================================
// PUBLIC ROUTES (No authentication required)
// ============================================

// Get all public resources
router.get('/public', 
  validateRequest([
    commonRules.page,
    commonRules.limit
  ]),
  auditMiddleware('RESOURCE_ACCESS'),
  async (req, res) => {
    try {
      const { page = 1, limit = 10 } = req.query;
      
      const resources = await Resource.find({ isPublished: true })
        .populate('category', 'name')
        .sort('-createdAt')
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .lean();

      const total = await Resource.countDocuments({ isPublished: true });

      res.json({
        success: true,
        data: resources,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Error fetching public resources:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch resources'
      });
    }
  }
);

// Get single public resource
router.get('/public/:id',
  validateRequest([commonRules.mongoId]),
  auditMiddleware('RESOURCE_ACCESS'),
  async (req, res) => {
    try {
      const resource = await Resource.findById(req.params.id)
        .populate('category', 'name')
        .lean();

      if (!resource || !resource.isPublished) {
        return res.status(404).json({
          success: false,
          error: 'Resource not found'
        });
      }

      res.json({
        success: true,
        data: resource
      });
    } catch (error) {
      console.error('Error fetching resource:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch resource'
      });
    }
  }
);

// ============================================
// PROTECTED ROUTES (Authentication required)
// ============================================

// Get all resources (authenticated users)
router.get('/',
  authenticate,
  requireMember,
  validateRequest([
    commonRules.page,
    commonRules.limit
  ]),
  auditMiddleware('RESOURCE_ACCESS'),
  async (req, res) => {
    try {
      const { page = 1, limit = 10 } = req.query;
      
      let query = { isPublished: true };
      
      // Admin can see all resources
      if (req.user.role === 'admin') {
        query = {};
      }

      const resources = await Resource.find(query)
        .populate('category', 'name')
        .populate('author', 'username')
        .sort('-createdAt')
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .lean();

      const total = await Resource.countDocuments(query);

      res.json({
        success: true,
        data: resources,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Error fetching resources:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch resources'
      });
    }
  }
);

// Get single resource
router.get('/:id',
  authenticate,
  requireMember,
  validateRequest([commonRules.mongoId]),
  auditMiddleware('RESOURCE_ACCESS'),
  async (req, res) => {
    try {
      const resource = await Resource.findById(req.params.id)
        .populate('category', 'name')
        .populate('author', 'username')
        .lean();

      if (!resource) {
        return res.status(404).json({
          success: false,
          error: 'Resource not found'
        });
      }

      // Check if user can access this resource
      if (!resource.isPublished && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'Access denied'
        });
      }

      res.json({
        success: true,
        data: resource
      });
    } catch (error) {
      console.error('Error fetching resource:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch resource'
      });
    }
  }
);

// ============================================
// ADMIN ROUTES (Admin only)
// ============================================

// Create new resource
router.post('/',
  authenticate,
  requireAdmin,
  upload.single('file'),
  handleUploadError,
  scanUploadedFile,
  validateRequest([
    commonRules.title,
    commonRules.description,
    resourceRules.type,
    resourceRules.category,
    resourceRules.tags
  ]),
  auditMiddleware('RESOURCE_UPLOAD'),
  async (req, res) => {
    try {
      const { title, description, type, category, tags } = req.body;
      
      // Check if category exists
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return res.status(400).json({
          success: false,
          error: 'Category not found'
        });
      }

      const resourceData = {
        title,
        description,
        type,
        category,
        tags: tags ? JSON.parse(tags) : [],
        author: req.user.id,
        isPublished: true
      };

      // Handle file upload
      if (req.file) {
        resourceData.fileUrl = `/uploads/${req.user.id}/${req.file.filename}`;
        resourceData.fileSize = req.file.size;
        resourceData.fileType = req.file.mimetype;
      }

      const resource = new Resource(resourceData);
      await resource.save();

      res.status(201).json({
        success: true,
        data: resource,
        message: 'Resource created successfully'
      });
    } catch (error) {
      console.error('Error creating resource:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create resource'
      });
    }
  }
);

// Update resource
router.put('/:id',
  authenticate,
  requireAdmin,
  validateRequest([
    commonRules.mongoId,
    commonRules.title,
    commonRules.description,
    resourceRules.tags
  ]),
  auditMiddleware('RESOURCE_UPDATE'),
  async (req, res) => {
    try {
      const resource = await Resource.findById(req.params.id);
      
      if (!resource) {
        return res.status(404).json({
          success: false,
          error: 'Resource not found'
        });
      }

      const { title, description, tags } = req.body;
      
      resource.title = title;
      resource.description = description;
      resource.tags = tags ? JSON.parse(tags) : resource.tags;
      
      await resource.save();

      res.json({
        success: true,
        data: resource,
        message: 'Resource updated successfully'
      });
    } catch (error) {
      console.error('Error updating resource:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update resource'
      });
    }
  }
);

// Delete resource
router.delete('/:id',
  authenticate,
  requireAdmin,
  validateRequest([commonRules.mongoId]),
  auditMiddleware('RESOURCE_DELETE'),
  async (req, res) => {
    try {
      const resource = await Resource.findById(req.params.id);
      
      if (!resource) {
        return res.status(404).json({
          success: false,
          error: 'Resource not found'
        });
      }

      // Delete associated file if exists
      if (resource.fileUrl) {
        const fs = require('fs');
        const filePath = resource.fileUrl.replace('/uploads/', 'uploads/');
        fs.unlink(filePath, (err) => {
          if (err) console.error('Error deleting file:', err);
        });
      }

      await resource.deleteOne();

      res.json({
        success: true,
        message: 'Resource deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting resource:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete resource'
      });
    }
  }
);

// ============================================
// FILE DOWNLOAD ROUTES
// ============================================

// Generate download URL
router.post('/:id/download-url',
  authenticate,
  requireMember,
  validateRequest([commonRules.mongoId]),
  auditMiddleware('RESOURCE_DOWNLOAD_REQUEST'),
  async (req, res) => {
    try {
      const resource = await Resource.findById(req.params.id);
      
      if (!resource) {
        return res.status(404).json({
          success: false,
          error: 'Resource not found'
        });
      }

      // Check if user can access this resource
      if (!resource.isPublished && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          error: 'Access denied'
        });
      }

      // Generate signed URL
      const signedUrl = generateSignedUrl(resource.fileUrl, 3600); // 1 hour expiry

      res.json({
        success: true,
        data: {
          downloadUrl: signedUrl.url,
          expiresAt: signedUrl.expiresAt
        }
      });
    } catch (error) {
      console.error('Error generating download URL:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate download URL'
      });
    }
  }
);

// Download file (with signed URL)
router.get('/download/:token',
  authenticate,
  requireMember,
  secureDownload,
  auditMiddleware('RESOURCE_DOWNLOAD'),
  async (req, res) => {
    try {
      // In production, validate token and get file path from database
      const filePath = path.join(__dirname, '../uploads', req.params.filename);
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          success: false,
          error: 'File not found'
        });
      }

      res.download(filePath);
    } catch (error) {
      console.error('Error downloading file:', error);
      res.status(500).json({
        success: false,
        error: 'Download failed'
      });
    }
  }
);

// ============================================
// ADMIN MANAGEMENT ROUTES
// ============================================

// Get all resources (admin only)
router.get('/admin/all',
  authenticate,
  requireAdmin,
  validateRequest([
    commonRules.page,
    commonRules.limit
  ]),
  auditMiddleware('ADMIN_RESOURCE_ACCESS'),
  async (req, res) => {
    try {
      const { page = 1, limit = 50 } = req.query;
      
      const resources = await Resource.find()
        .populate('category', 'name')
        .populate('author', 'username email')
        .sort('-createdAt')
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .lean();

      const total = await Resource.countDocuments();

      res.json({
        success: true,
        data: resources,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Error fetching all resources:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch resources'
      });
    }
  }
);

// Toggle resource publish status
router.patch('/:id/publish',
  authenticate,
  requireAdmin,
  validateRequest([commonRules.mongoId]),
  auditMiddleware('ADMIN_RESOURCE_PUBLISH'),
  async (req, res) => {
    try {
      const resource = await Resource.findById(req.params.id);
      
      if (!resource) {
        return res.status(404).json({
          success: false,
          error: 'Resource not found'
        });
      }

      resource.isPublished = !resource.isPublished;
      await resource.save();

      res.json({
        success: true,
        data: resource,
        message: `Resource ${resource.isPublished ? 'published' : 'unpublished'} successfully`
      });
    } catch (error) {
      console.error('Error toggling publish status:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update resource'
      });
    }
  }
);

module.exports = router;