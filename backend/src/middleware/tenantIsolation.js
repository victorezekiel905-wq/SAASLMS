const { errorResponse } = require('../utils/response');

const tenantIsolation = (req, res, next) => {
  // Super Admin can access all tenants
  if (req.userRole === 'SUPER_ADMIN') {
    return next();
  }

  // Ensure user has a tenant
  if (!req.tenantId) {
    return errorResponse(res, 403, 'No tenant associated with your account');
  }

  // For operations on tenant-specific resources
  // Validate tenantId in params or body matches user's tenantId
  const resourceTenantId = req.params.tenantId || req.body.tenantId;
  
  if (resourceTenantId && resourceTenantId !== req.tenantId) {
    return errorResponse(res, 403, 'Access denied to this resource');
  }

  next();
};

module.exports = tenantIsolation;
