/**
 * Audit Logging Middleware
 * Tracks all security-relevant events
 */

const fs = require('fs');
const path = require('path');

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

/**
 * Audit Log Schema (for MongoDB)
 * Create this model in models/AuditLog.js
 */
const auditLogSchema = {
  userId: String,
  action: String,
  resource: String,
  resourceId: String,
  ipAddress: String,
  userAgent: String,
  status: String, // success, failure, warning
  details: Object,
  timestamp: Date
};

/**
 * Log to file
 */
const logToFile = (logData) => {
  const logFile = path.join(logsDir, `audit-${new Date().toISOString().split('T')[0]}.log`);
  const logEntry = `${new Date().toISOString()} | ${JSON.stringify(logData)}\n`;
  
  fs.appendFile(logFile, logEntry, (err) => {
    if (err) console.error('Error writing to audit log:', err);
  });
};

/**
 * Log to database (implement with your DB)
 */
const logToDatabase = async (logData) => {
  try {
    // Implement database logging here
    // Example with MongoDB:
    // const AuditLog = require('../models/AuditLog');
    // await AuditLog.create(logData);
    
    console.log('[AUDIT]', logData);
  } catch (error) {
    console.error('Error logging to database:', error);
  }
};

/**
 * Create audit log entry
 */
const createAuditLog = async (req, action, status = 'success', details = {}) => {
  const logData = {
    userId: req.user?.id || 'anonymous',
    username: req.user?.username || 'anonymous',
    action,
    resource: req.baseUrl + req.path,
    resourceId: req.params.id || null,
    ipAddress: req.ip || req.connection.remoteAddress,
    userAgent: req.get('user-agent'),
    method: req.method,
    status,
    details,
    timestamp: new Date()
  };

  // Log to both file and database
  logToFile(logData);
  await logToDatabase(logData);

  return logData;
};

/**
 * Audit middleware for tracking actions
 */
const auditMiddleware = (action) => {
  return async (req, res, next) => {
    // Store original send function
    const originalSend = res.send;

    // Override send function to capture response
    res.send = function(data) {
      // Determine status based on response
      const status = res.statusCode >= 200 && res.statusCode < 300 ? 'success' : 'failure';
      
      // Create audit log
      createAuditLog(req, action, status, {
        statusCode: res.statusCode,
        responseSize: data?.length || 0
      }).catch(err => console.error('Audit log error:', err));

      // Call original send
      return originalSend.call(this, data);
    };

    next();
  };
};

/**
 * Log authentication attempts
 */
const logAuthAttempt = async (req, success, reason = null) => {
  await createAuditLog(
    req,
    'AUTH_ATTEMPT',
    success ? 'success' : 'failure',
    {
      email: req.body.email,
      reason,
      timestamp: new Date()
    }
  );
};

/**
 * Log resource access
 */
const logResourceAccess = async (req, resourceType, resourceId) => {
  await createAuditLog(
    req,
    'RESOURCE_ACCESS',
    'success',
    {
      resourceType,
      resourceId,
      action: req.method
    }
  );
};

/**
 * Log file upload
 */
const logFileUpload = async (req, file, success = true) => {
  await createAuditLog(
    req,
    'FILE_UPLOAD',
    success ? 'success' : 'failure',
    {
      filename: file?.originalname,
      size: file?.size,
      mimetype: file?.mimetype,
      destination: file?.destination
    }
  );
};

/**
 * Log admin actions
 */
const logAdminAction = async (req, action, targetUserId = null) => {
  await createAuditLog(
    req,
    `ADMIN_${action.toUpperCase()}`,
    'success',
    {
      targetUserId,
      action
    }
  );
};

/**
 * Log security events
 */
const logSecurityEvent = async (req, eventType, severity = 'warning', details = {}) => {
  await createAuditLog(
    req,
    `SECURITY_${eventType.toUpperCase()}`,
    severity,
    details
  );
};

/**
 * Log failed login attempts
 */
const logFailedLogin = async (req, email, reason) => {
  await createAuditLog(
    req,
    'LOGIN_FAILED',
    'failure',
    {
      email,
      reason,
      attempts: req.loginAttempts || 1
    }
  );
};

/**
 * Log account lockout
 */
const logAccountLockout = async (req, userId, email) => {
  await createAuditLog(
    req,
    'ACCOUNT_LOCKED',
    'warning',
    {
      userId,
      email,
      reason: 'Too many failed login attempts'
    }
  );
};

/**
 * Get audit logs (for admin dashboard)
 */
const getAuditLogs = async (filters = {}) => {
  try {
    // Implement database query here
    // Example:
    // const AuditLog = require('../models/AuditLog');
    // return await AuditLog.find(filters).sort('-timestamp').limit(100);
    
    return [];
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    return [];
  }
};

module.exports = {
  auditMiddleware,
  createAuditLog,
  logAuthAttempt,
  logResourceAccess,
  logFileUpload,
  logAdminAction,
  logSecurityEvent,
  logFailedLogin,
  logAccountLockout,
  getAuditLogs
};
