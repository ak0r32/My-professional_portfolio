const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// Create uploads directory if it doesn't exist
const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Allowed MIME types - whitelist approach
const ALLOWED_MIME_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'application/pdf': 'pdf',
  'text/plain': 'txt',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/zip': 'zip',
  'application/x-zip-compressed': 'zip'
};

// Dangerous file extensions to block
const DANGEROUS_EXTENSIONS = [
  'exe', 'bat', 'cmd', 'com', 'pif', 'scr', 'vbs', 'js', 'jar', 'zip',
  'rar', '7z', 'sh', 'bash', 'php', 'asp', 'aspx', 'jsp', 'py', 'pl'
];

// Configure storage with secure filename
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function(req, file, cb) {
    // Generate cryptographically secure random filename
    const randomBytes = crypto.randomBytes(16).toString('hex');
    const ext = path.extname(file.originalname).toLowerCase();
    const basename = path.basename(file.originalname, ext);
    
    // Sanitize filename - remove special characters
    const sanitizedName = basename
      .replace(/[^a-zA-Z0-9-_]/g, '_')
      .substring(0, 50);
    
    const filename = `${sanitizedName}-${randomBytes}${ext}`;
    cb(null, filename);
  }
});

// Enhanced file filter with security checks
const fileFilter = (req, file, cb) => {
  try {
    // Check MIME type (whitelist approach)
    if (!ALLOWED_MIME_TYPES[file.mimetype]) {
      return cb(new Error(`File type not allowed: ${file.mimetype}`), false);
    }

    // Check file extension
    const ext = path.extname(file.originalname).toLowerCase().substring(1);
    if (DANGEROUS_EXTENSIONS.includes(ext)) {
      return cb(new Error(`Dangerous file extension: .${ext}`), false);
    }

    // Check filename for path traversal attempts
    if (file.originalname.includes('..') || file.originalname.includes('/') || file.originalname.includes('\\')) {
      return cb(new Error('Invalid filename: path traversal detected'), false);
    }

    // Filename length check
    if (file.originalname.length > 255) {
      return cb(new Error('Filename too long'), false);
    }

    cb(null, true);
  } catch (error) {
    cb(error, false);
  }
};

// Configure multer with security settings
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB default
    files: 1 // Only allow single file upload
  }
});

// Middleware to handle multer errors
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'FILE_TOO_LARGE') {
      return res.status(400).json({ 
        success: false, 
        error: 'File size exceeds maximum limit (10MB)' 
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ 
        success: false, 
        error: 'Only one file can be uploaded at a time' 
      });
    }
  }
  
  if (err) {
    return res.status(400).json({ 
      success: false, 
      error: err.message || 'File upload failed' 
    });
  }
  
  next();
};

module.exports = {
  upload,
  handleUploadError
};