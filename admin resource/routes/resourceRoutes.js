const express = require('express');
const router = express.Router();
const Resource = require('../models/Resource');
const Category = require('../models/Category');
const { body, validationResult, param } = require('express-validator');
const authMiddleware = require('../middleware/authMiddleware');
const { upload, handleUploadError } = require('../middleware/uploadMiddleware');

// Validation middleware for MongoDB ObjectId
const validateObjectId = param('id').isMongoId().withMessage('Invalid resource ID');

// Get all resources with pagination and filtering
router.get('/', async (req, res) => {
  try {
    const { 
      type, 
      category, 
      tag, 
      search, 
      page = 1, 
      limit = 10,
      sort = '-createdAt'
    } = req.query;
    
    // Validate pagination
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10)); // Max 100 per page
    
    const query = { isPublished: true };
    
    // Whitelist allowed types
    const allowedTypes = ['pdf', 'cheatsheet', 'note', 'video', 'link', 'tool', 'other'];
    if (type && allowedTypes.includes(type)) {
      query.type = type;
    }
    
    // Validate category ID
    if (category && category.match(/^[0-9a-fA-F]{24}$/)) {
      query.category = category;
    }
    
    // Filter by tag
    if (tag && typeof tag === 'string') {
      query.tags = tag;
    }
    
    // Search with text index
    if (search && typeof search === 'string' && search.length > 0 && search.length < 100) {
      query.$text = { $search: search };
    }
    
    // Whitelist allowed sort fields
    const allowedSortFields = ['createdAt', 'views', 'downloads', 'likes'];
    let sortField = '-createdAt';
    if (sort) {
      const field = sort.replace(/^-/, '');
      if (allowedSortFields.includes(field)) {
        sortField = sort;
      }
    }
    
    const skip = (pageNum - 1) * limitNum;
    
    const resources = await Resource.find(query)
      .populate('category', 'name icon color')
      .populate('author', 'username profilePicture')
      .sort(sortField)
      .skip(skip)
      .limit(limitNum)
      .lean(); // Use lean for better performance on read-only queries
    
    const total = await Resource.countDocuments(query);
    
    res.json({
      success: true,
      data: resources,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Error fetching resources:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch resources' 
    });
  }
});

// Get single resource
router.get('/:id', validateObjectId, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id)
      .populate('category', 'name icon color')
      .populate('author', 'username profilePicture');
    
    if (!resource || !resource.isPublished) {
      return res.status(404).json({ 
        success: false, 
        error: 'Resource not found' 
      });
    }
    
    // Increment view count safely
    resource.views = (resource.views || 0) + 1;
    await resource.save();
    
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
});

// Create new resource (admin only)
router.post('/', 
  authMiddleware,
  upload.single('file'),
  handleUploadError,
  [
    body('title')
      .notEmpty().withMessage('Title is required')
      .isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters')
      .trim()
      .escape(),
    body('description')
      .notEmpty().withMessage('Description is required')
      .isLength({ min: 10, max: 1000 }).withMessage('Description must be 10-1000 characters')
      .trim()
      .escape(),
    body('type').isIn(['pdf', 'cheatsheet', 'note', 'video', 'link', 'tool', 'other']),
    body('category').isMongoId().withMessage('Valid category ID is required'),
    body('videoUrl').optional().isURL().withMessage('Invalid video URL'),
    body('tags').optional().isArray()
  ],
  async (req, res) => {
    try {
      // Check if user is admin
      if (req.user.role !== 'admin') {
        // Clean up uploaded file if exists
        if (req.file) {
          const fs = require('fs');
          fs.unlink(req.file.path, (err) => {
            if (err) console.error('Error deleting file:', err);
          });
        }
        return res.status(403).json({ 
          success: false, 
          error: 'Only administrators can upload resources' 
        });
      }
      
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        // Clean up uploaded file if exists
        if (req.file) {
          const fs = require('fs');
          fs.unlink(req.file.path, (err) => {
            if (err) console.error('Error deleting file:', err);
          });
        }
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }
      
      const { title, description, type, category, videoUrl, tags } = req.body;
      
      // Check if category exists
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        if (req.file) {
          const fs = require('fs');
          fs.unlink(req.file.path, (err) => {
            if (err) console.error('Error deleting file:', err);
          });
        }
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
      if (req.file && type !== 'video' && type !== 'link') {
        resourceData.fileUrl = `/uploads/${req.file.filename}`;
      }
      
      // Handle video URL
      if (type === 'video' && videoUrl) {
        resourceData.videoUrl = videoUrl;
      }

      // Handle link type
      if (type === 'link' && videoUrl) {
        resourceData.videoUrl = videoUrl;
      }
      
      const resource = new Resource(resourceData);
      await resource.save();
      
      // Update category resource count
      await Category.updateResourceCount(category);
      
      res.status(201).json({
        success: true,
        data: resource,
        message: 'Resource created successfully'
      });
    } catch (error) {
      // Clean up uploaded file if exists
      if (req.file) {
        const fs = require('fs');
        fs.unlink(req.file.path, (err) => {
          if (err) console.error('Error deleting file:', err);
        });
      }
      console.error('Error creating resource:', error);
      res.status(500).json({ 
        success: false, 
        error: 'Failed to create resource' 
      });
    }
  }
);

// Update resource (protected)
router.put('/:id', authMiddleware, validateObjectId, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    
    if (!resource) {
      return res.status(404).json({ 
        success: false, 
        error: 'Resource not found' 
      });
    }
    
    // Check if user is author or admin
    if (resource.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        error: 'Not authorized to update this resource' 
      });
    }
    
    // Whitelist allowed updates
    const allowedUpdates = ['title', 'description', 'tags', 'isFeatured'];
    const updates = {};
    
    allowedUpdates.forEach(field => {
      if (field in req.body) {
        updates[field] = req.body[field];
      }
    });

    // Sanitize title and description
    if (updates.title) {
      updates.title = updates.title.substring(0, 200);
    }
    if (updates.description) {
      updates.description = updates.description.substring(0, 1000);
    }
    
    Object.keys(updates).forEach(key => {
      resource[key] = updates[key];
    });
    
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
});

// Delete resource (protected)
router.delete('/:id', authMiddleware, validateObjectId, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    
    if (!resource) {
      return res.status(404).json({ 
        success: false, 
        error: 'Resource not found' 
      });
    }
    
    // Check if user is author or admin
    if (resource.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        error: 'Not authorized to delete this resource' 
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
    
    // Update category resource count
    await Category.updateResourceCount(resource.category);
    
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
});

// Like resource
router.post('/:id/like', authMiddleware, validateObjectId, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    
    if (!resource) {
      return res.status(404).json({ 
        success: false, 
        error: 'Resource not found' 
      });
    }

    if (!resource.isPublished) {
      return res.status(404).json({ 
        success: false, 
        error: 'Resource not found' 
      });
    }
    
    resource.likes = (resource.likes || 0) + 1;
    await resource.save();
    
    res.json({
      success: true,
      data: { likes: resource.likes },
      message: 'Resource liked'
    });
  } catch (error) {
    console.error('Error liking resource:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to like resource' 
    });
  }
});

// Get featured resources
router.get('/featured', async (req, res) => {
  try {
    const featuredResources = await Resource.find({ isFeatured: true, isPublished: true })
      .populate('category', 'name icon color')
      .populate('author', 'username profilePicture')
      .limit(6)
      .sort('-createdAt')
      .lean();
    
    res.json({
      success: true,
      data: featuredResources
    });
  } catch (error) {
    console.error('Error fetching featured resources:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch featured resources' 
    });
  }
});

module.exports = router;