/**
 * Advanced File Upload Security Middleware
 * Implements comprehensive file upload protection
 */

const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { logFileUpload, logSecurityEvent } = require('./auditLogger');

// Create uploads directory if it doesn't exist
const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Allowed MIME types - whitelist approach
const ALLOWED_MIME_TYPES = {
  'application/pdf': 'pdf',
  'video/mp4': 'mp4',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif'
};

// Dangerous file extensions to block
const DANGEROUS_EXTENSIONS = [
  'exe', 'bat', 'cmd', 'com', 'pif', 'scr', 'vbs', 'js', 'jar',
  'php', 'asp', 'aspx', 'jsp', 'py', 'pl', 'sh', 'bash', 'ps1',
  'dll', 'sys', 'drv', 'msi', 'app', 'apk', 'ipa', 'deb', 'rpm'
];

// Maximum file size (50MB)
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE) || 50 * 1024 * 1024;

/**
 * File scanner (basic implementation)
 * In production, integrate with antivirus API
 */
const scanFile = async (filePath) => {
  try {
    // Basic file scanning
    const stats = fs.statSync(filePath);
    
    // Check file size
    if (stats.size > MAX_FILE_SIZE) {
      return { safe: false, reason: 'File size exceeds limit' };
    }

    // Check for suspicious content patterns
    const buffer = fs.readFileSync(filePath, { encoding: 'utf8', flag: 'r' });
    const suspiciousPatterns = [
      /<script>/gi,
      /javascript:/gi,
      /on\w+=/gi,
      /eval\(/gi,
      /base64_decode/gi,
      /shell_exec/gi,
      /system\(/gi,
      /exec\(/gi
    ];

    for (const pattern of suspiciousPatterns) {
      if (pattern.test(buffer)) {
        return { safe: false, reason: 'Suspicious content detected' };
      }
    }

    return { safe: true };
  } catch (error) {
    console.error('File scan error:', error);
    return { safe: false, reason: 'Scan failed' };
  }
};

/**
 * Generate secure filename with UUID
 */
const generateSecureFilename = (originalName) => {
  const uuid = crypto.randomUUID();
  const ext = path.extname(originalName).toLowerCase();
  
  // Validate extension
  const extWithoutDot = ext.substring(1);
  if (DANGEROUS_EXTENSIONS.includes(extWithoutDot)) {
    throw new Error(`Dangerous file extension: ${ext}`);
  }

  return `${uuid}${ext}`;
};

/**
 * Configure storage with security features
 */
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    // Create user-specific directory for better organization
    const userDir = path.join(uploadDir, req.user?.id || 'anonymous');
    if (!fs.existsSync(userDir)) {
      fs.mkdirSync(userDir, { recursive: true });
    }
    cb(null, userDir);
  },
  filename: function(req, file, cb) {
    try {
      const secureFilename = generateSecureFilename(file.originalname);
      cb(null, secureFilename);
    } catch (error) {
      cb(error);
    }
  }
});

/**
 * Enhanced file filter with security checks
 */
const fileFilter = (req, file, cb) => {
  try {
    // Check MIME type (whitelist approach)
    if (!ALLOWED_MIME_TYPES[file.mimetype]) {
      logSecurityEvent(req, 'INVALID_FILE_TYPE', 'warning', {
        mimetype: file.mimetype,
        filename: file.originalname
      });
      return cb(new Error(`File type not allowed: ${file.mimetype}`), false);
    }

    // Check file extension
    const ext = path.extname(file.originalname).toLowerCase().substring(1);
    if (DANGEROUS_EXTENSIONS.includes(ext)) {
      logSecurityEvent(req, 'DANGEROUS_FILE_EXTENSION', 'warning', {
        extension: ext,
        filename: file.originalname
      });
      return cb(new Error(`Dangerous file extension: .${ext}`), false);
    }

    // Check filename for path traversal attempts
    if (file.originalname.includes('..') || file.originalname.includes('/') || file.originalname.includes('\\')) {
      logSecurityEvent(req, 'PATH_TRAVERSAL_ATTEMPT', 'warning', {
        filename: file.originalname
      });
      return cb(new Error('Invalid filename: path traversal detected'), false);
    }

    // Filename length check
    if (file.originalname.length > 255) {
      return cb(new Error('Filename too long'), false);
    }

    // File size check
    if (file.size > MAX_FILE_SIZE) {
      return cb(new Error(`File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit`), false);
    }

    cb(null, true);
  } catch (error) {
    cb(error, false);
  }
};

/**
 * Configure multer with security settings
 */
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1, // Only allow single file upload
    fields: 10 // Maximum number of form fields
  }
});

/**
 * Middleware to handle multer errors
 */
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ 
        success: false, 
        error: `File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit` 
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ 
        success: false, 
        error: 'Only one file can be uploaded at a time' 
      });
    }
    if (err.code === 'LIMIT_FIELD_COUNT') {
      return res.status(400).json({ 
        success: false, 
        error: 'Too many form fields' 
      });
    }
  }
  
  if (err) {
    logSecurityEvent(req, 'FILE_UPLOAD_ERROR', 'error', {
      error: err.message
    });
    return res.status(400).json({ 
      success: false, 
      error: err.message || 'File upload failed' 
    });
  }
  
  next();
};

/**
 * Post-upload file scanning
 */
const scanUploadedFile = async (req, res, next) => {
  if (!req.file) {
    return next();
  }

  try {
    const scanResult = await scanFile(req.file.path);
    
    if (!scanResult.safe) {
      // Delete the unsafe file
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting unsafe file:', err);
      });
      
      logSecurityEvent(req, 'MALICIOUS_FILE_BLOCKED', 'warning', {
        filename: req.file.originalname,
        reason: scanResult.reason
      });
      
      return res.status(400).json({
        success: false,
        error: `File rejected: ${scanResult.reason}`
      });
    }

    // Log successful upload
    await logFileUpload(req, req.file, true);
    
    next();
  } catch (error) {
    console.error('File scan error:', error);
    
    // Delete file on scan error
    if (req.file?.path) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting file after scan error:', err);
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'File security check failed'
    });
  }
};

/**
 * Generate temporary signed URL for downloads
 */
const generateSignedUrl = (filePath, expiresIn = 3600) => {
  // In production, integrate with cloud storage service
  // Example for AWS S3 or Cloudinary
  
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + (expiresIn * 1000);
  
  return {
    url: `/api/files/download/${token}`,
    token,
    expiresAt
  };
};

/**
 * Clean up old files (cron job)
 */
const cleanupOldFiles = async (maxAgeHours = 24) => {
  try {
    const maxAge = maxAgeHours * 60 * 60 * 1000;
    const cutoffTime = Date.now() - maxAge;
    
    const files = fs.readdirSync(uploadDir, { recursive: true });
    
    for (const file of files) {
      const filePath = path.join(uploadDir, file);
      const stats = fs.statSync(filePath);
      
      if (stats.isFile() && stats.mtimeMs < cutoffTime) {
        fs.unlinkSync(filePath);
        console.log(`Cleaned up old file: ${filePath}`);
      }
    }
  } catch (error) {
    console.error('File cleanup error:', error);
  }
};

/**
 * File download middleware with security checks
 */
const secureDownload = async (req, res, next) => {
  try {
    const { token } = req.params;
    
    // Validate token
    if (!token || token.length !== 64) {
      return res.status(400).json({
        success: false,
        error: 'Invalid download token'
      });
    }

    // Check if token exists and is valid
    // In production, store tokens in database with expiration
    
    // Verify user has permission to download
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    // Log download attempt
    await logSecurityEvent(req, 'FILE_DOWNLOAD', 'success', {
      token: token.substring(0, 10) + '...'
    });

    next();
  } catch (error) {
    console.error('Download security check error:', error);
    res.status(500).json({
      success: false,
      error: 'Download failed'
    });
  }
};

module.exports = {
  upload,
  handleUploadError,
  scanUploadedFile,
  generateSignedUrl,
  cleanupOldFiles,
  secureDownload,
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE
};