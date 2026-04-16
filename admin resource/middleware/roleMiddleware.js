/**
 * Role-Based Access Control (RBAC) Middleware
 * Implements authorization checks for different user roles
 */

const ROLES = {
  ADMIN: 'admin',
  MEMBER: 'user',
  VISITOR: 'viewer'
};

const PERMISSIONS = {
  ADMIN: ['upload', 'manage', 'delete', 'view_premium', 'view_public'],
  MEMBER: ['view_premium', 'view_public'],
  VISITOR: ['view_public']
};

/**
 * Check if user has required role
 * @param {Array<string>} allowedRoles - Array of allowed roles
 */
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      // Check if user is authenticated
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
      }

      // Check if user has required role
      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          error: 'Insufficient permissions',
          required: allowedRoles,
          current: req.user.role
        });
      }

      next();
    } catch (error) {
      console.error('Role check error:', error);
      res.status(500).json({
        success: false,
        error: 'Authorization check failed'
      });
    }
  };
};

/**
 * Check if user has specific permission
 * @param {string} permission - Required permission
 */
const requirePermission = (permission) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
      }

      const userPermissions = PERMISSIONS[req.user.role.toUpperCase()] || [];

      if (!userPermissions.includes(permission)) {
        return res.status(403).json({
          success: false,
          error: `Permission denied: ${permission} required`,
          userRole: req.user.role
        });
      }

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      res.status(500).json({
        success: false,
        error: 'Permission check failed'
      });
    }
  };
};

/**
 * Check if user is admin
 */
const requireAdmin = requireRole(ROLES.ADMIN);

/**
 * Check if user is member or admin
 */
const requireMember = requireRole(ROLES.ADMIN, ROLES.MEMBER);

/**
 * Check if user owns the resource or is admin
 */
const requireOwnerOrAdmin = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    // Admin can access everything
    if (req.user.role === ROLES.ADMIN) {
      return next();
    }

    // Check if user owns the resource
    const resourceOwnerId = req.resource?.author?.toString() || req.params.userId;
    
    if (resourceOwnerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'You can only access your own resources'
      });
    }

    next();
  } catch (error) {
    console.error('Ownership check error:', error);
    res.status(500).json({
      success: false,
      error: 'Ownership check failed'
    });
  }
};

module.exports = {
  ROLES,
  PERMISSIONS,
  requireRole,
  requirePermission,
  requireAdmin,
  requireMember,
  requireOwnerOrAdmin
};
