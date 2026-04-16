import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { fileUploadConfig } from '../config/env';
import { IFileUpload } from '../types';

// Ensure upload directory exists
const ensureUploadDir = (): void => {
  const uploadPath = fileUploadConfig.uploadPath;
  
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }

  // Create subdirectories
  const subDirs = ['videos', 'pdfs', 'images', 'temp'];
  subDirs.forEach(dir => {
    const dirPath = path.join(uploadPath, dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  });
};

// Initialize upload directory
ensureUploadDir();

// File filter for security
const fileFilter = (
  req: Express.Request,
  file: Express.Multer.File,
  callback: multer.FileFilterCallback
): void => {
  const allowedTypes = [
    ...fileUploadConfig.allowedTypes.video,
    ...fileUploadConfig.allowedTypes.pdf,
    ...fileUploadConfig.allowedTypes.image,
  ];

  if (allowedTypes.includes(file.mimetype)) {
    callback(null, true);
  } else {
    callback(new Error(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`));
  }
};

// Storage configuration
const storage = multer.diskStorage({
  destination: (
    req: Express.Request,
    file: Express.Multer.File,
    callback: (error: Error | null, destination: string) => void
  ) => {
    const category = fileUploadConfig.getMimeTypeCategory(file.mimetype);
    let uploadDir = path.join(fileUploadConfig.uploadPath, 'temp');

    if (category === 'video') {
      uploadDir = path.join(fileUploadConfig.uploadPath, 'videos');
    } else if (category === 'pdf') {
      uploadDir = path.join(fileUploadConfig.uploadPath, 'pdfs');
    } else if (category === 'image') {
      uploadDir = path.join(fileUploadConfig.uploadPath, 'images');
    }

    callback(null, uploadDir);
  },
  filename: (
    req: Express.Request,
    file: Express.Multer.File,
    callback: (error: Error | null, filename: string) => void
  ) => {
    const uniqueId = uuidv4();
    const fileExtension = path.extname(file.originalname);
    const safeFileName = file.originalname
      .replace(fileExtension, '')
      .replace(/[^a-zA-Z0-9]/g, '_')
      .toLowerCase();
    
    const fileName = `${safeFileName}_${uniqueId}${fileExtension}`;
    callback(null, fileName);
  },
});

// Multer instance configuration
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: fileUploadConfig.maxSize,
    files: 1, // Single file upload
  },
});

// File validation helper
export const validateFile = (file: IFileUpload): { valid: boolean; error?: string } => {
  // Check file size
  if (file.size > fileUploadConfig.maxSize) {
    return {
      valid: false,
      error: `File size exceeds maximum limit of ${fileUploadConfig.maxSize / (1024 * 1024)}MB`,
    };
  }

  // Check file type
  const allowedTypes = [
    ...fileUploadConfig.allowedTypes.video,
    ...fileUploadConfig.allowedTypes.pdf,
    ...fileUploadConfig.allowedTypes.image,
  ];

  if (!allowedTypes.includes(file.mimetype)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`,
    };
  }

  // Check for potentially dangerous file extensions
  const dangerousExtensions = ['.exe', '.bat', '.cmd', '.sh', '.php', '.js', '.py'];
  const fileExtension = path.extname(file.originalname).toLowerCase();
  
  if (dangerousExtensions.includes(fileExtension)) {
    return {
      valid: false,
      error: 'Potentially dangerous file type detected',
    };
  }

  return { valid: true };
};

// Get file category based on MIME type
export const getFileCategory = (mimeType: string): string => {
  return fileUploadConfig.getMimeTypeCategory(mimeType);
};

// Generate secure file URL
export const generateFileUrl = (fileName: string, category: string): string => {
  return `/api/files/${category}/${fileName}`;
};

// Clean up temporary files
export const cleanupTempFiles = (): void => {
  const tempDir = path.join(fileUploadConfig.uploadPath, 'temp');
  
  if (fs.existsSync(tempDir)) {
    const files = fs.readdirSync(tempDir);
    const now = Date.now();
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours

    files.forEach(file => {
      const filePath = path.join(tempDir, file);
      const stats = fs.statSync(filePath);
      
      if (now - stats.mtime.getTime() > maxAge) {
        fs.unlinkSync(filePath);
      }
    });
  }
};

// Move file from temp to permanent location
export const moveFileToPermanentLocation = (
  tempFilePath: string,
  category: string,
  fileName: string
): string => {
  const targetDir = path.join(fileUploadConfig.uploadPath, category);
  const targetPath = path.join(targetDir, fileName);

  // Ensure target directory exists
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  // Move file
  fs.renameSync(tempFilePath, targetPath);
  return targetPath;
};

// Delete file
export const deleteFile = (filePath: string): boolean => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
};

// Get file info
export const getFileInfo = (filePath: string): { exists: boolean; size: number; mimeType?: string } => {
  try {
    if (!fs.existsSync(filePath)) {
      return { exists: false, size: 0 };
    }

    const stats = fs.statSync(filePath);
    return {
      exists: true,
      size: stats.size,
    };
  } catch (error) {
    console.error('Error getting file info:', error);
    return { exists: false, size: 0 };
  }
};

// Upload file helper
export const uploadFile = async (
  file: Express.Multer.File,
  resourceType: string
): Promise<{ fileName: string; fileSize: number; fileType: string; fileUrl: string }> => {
  const category = getFileCategory(file.mimetype);
  const fileName = file.filename;
  const fileSize = file.size;
  const fileType = file.mimetype;
  
  // Generate file URL
  const fileUrl = generateFileUrl(fileName, category);
  
  return {
    fileName,
    fileSize,
    fileType,
    fileUrl,
  };
};