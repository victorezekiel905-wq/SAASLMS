const prisma = require('../config/database');

const createAuditLog = async (data) => {
  try {
    await prisma.auditLog.create({
      data: {
        tenantId: data.tenantId || null,
        userId: data.userId || null,
        action: data.action,
        entity: data.entity,
        entityId: data.entityId || null,
        changes: data.changes || null,
        ipAddress: data.ipAddress || null,
        userAgent: data.userAgent || null,
      },
    });
  } catch (error) {
    console.error('Audit log error:', error);
  }
};

module.exports = { createAuditLog };
