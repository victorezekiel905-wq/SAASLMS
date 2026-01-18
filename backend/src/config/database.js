const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' 
    ? ['query', 'error', 'warn'] 
    : ['error'],
});

// Middleware to add tenant context to all queries
prisma.$use(async (params, next) => {
  // Skip for models that don't have tenantId
  const modelsWithoutTenant = ['User', 'AuditLog'];
  
  if (!modelsWithoutTenant.includes(params.model)) {
    // Auto-inject tenantId filter if present in context
    if (params.action === 'findMany' || params.action === 'findFirst') {
      if (params.args.where) {
        if (params.args.where.tenantId === undefined && global.currentTenantId) {
          params.args.where.tenantId = global.currentTenantId;
        }
      } else if (global.currentTenantId) {
        params.args.where = { tenantId: global.currentTenantId };
      }
    }
  }

  return next(params);
});

module.exports = prisma;
