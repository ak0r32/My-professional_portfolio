/**
 * Audit Log Model
 * Stores all security-relevant events
 */

const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  username: {
    type: String,
    default: 'anonymous'
  },
  action: {
    type: String,
    required: true,
    enum: [
      'AUTH_ATTEMPT',
      'LOGIN_SUCCESS',
      'LOGIN_FAILED',
      'LOGOUT',
      'REGISTER',
      'PASSWORD_CHANGE',
      'PASSWORD_RESET',
      'ACCOUNT_LOCKED',
      'RESOURCE_ACCESS',
      'RESOURCE_UPLOAD',
      'RESOURCE_DOWNLOAD',
      'RESOURCE_DELETE',
      'RESOURCE_UPDATE',
      'FILE_UPLOAD',
      'ADMIN_ACTION',
      'ADMIN_USER_CREATE',
      'ADMIN_USER_UPDATE',
      'ADMIN_USER_DELETE',
      'ADMIN_ROLE_CHANGE',
      'SECURITY_XSS_ATTEMPT',
      'SECURITY_SQL_INJECTION',
      'SECURITY_PATH_TRAVERSAL',
      'SECURITY_RATE_LIMIT',
      'SECURITY_INVALID_TOKEN',
      'SECURITY_SUSPICIOUS_REQUEST'
    ]
  },
  resource: {
    type: String,
    default: null
  },
  resourceId: {
    type: String,
    default: null
  },
  ipAddress: {
    type: String,
    required: true
  },
  userAgent: {
    type: String,
    default: null
  },
  method: {
    type: String,
    enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    default: null
  },
  status: {
    type: String,
    enum: ['success', 'failure', 'warning', 'error'],
    required: true
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

// Indexes for faster queries
auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ action: 1, timestamp: -1 });
auditLogSchema.index({ ipAddress: 1, timestamp: -1 });
auditLogSchema.index({ status: 1, timestamp: -1 });

// TTL index - automatically delete logs older than 90 days
auditLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 7776000 }); // 90 days

// Static method to get recent logs
auditLogSchema.statics.getRecentLogs = function(limit = 100) {
  return this.find()
    .sort('-timestamp')
    .limit(limit)
    .populate('userId', 'username email')
    .lean();
};

// Static method to get logs by user
auditLogSchema.statics.getLogsByUser = function(userId, limit = 50) {
  return this.find({ userId })
    .sort('-timestamp')
    .limit(limit)
    .lean();
};

// Static method to get failed login attempts
auditLogSchema.statics.getFailedLogins = function(ipAddress, since) {
  return this.countDocuments({
    action: 'LOGIN_FAILED',
    ipAddress,
    timestamp: { $gte: since }
  });
};

// Static method to get security events
auditLogSchema.statics.getSecurityEvents = function(limit = 100) {
  return this.find({
    action: { $regex: /^SECURITY_/ }
  })
    .sort('-timestamp')
    .limit(limit)
    .lean();
};

// Static method to get admin actions
auditLogSchema.statics.getAdminActions = function(limit = 100) {
  return this.find({
    action: { $regex: /^ADMIN_/ }
  })
    .sort('-timestamp')
    .limit(limit)
    .populate('userId', 'username email')
    .lean();
};

module.exports = mongoose.model('AuditLog', auditLogSchema);
