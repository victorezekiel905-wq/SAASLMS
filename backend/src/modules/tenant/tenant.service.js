const prisma = require('../../config/database');
const AppError = require('../../utils/AppError');

class TenantService {
  async createTenant(data) {
    const { name, slug, email, phone, address, subscriptionPlan } = data;

    // Check if slug or email already exists
    const existing = await prisma.tenant.findFirst({
      where: {
        OR: [{ slug }, { email }],
      },
    });

    if (existing) {
      throw new AppError('School with this slug or email already exists', 409);
    }

    // Set limits based on plan
    const planLimits = {
      FREE: { maxStudents: 100, maxTeachers: 10, maxStorage: 1048576 },
      BASIC: { maxStudents: 500, maxTeachers: 50, maxStorage: 5242880 },
      PRO: { maxStudents: 2000, maxTeachers: 200, maxStorage: 10485760 },
      ENTERPRISE: { maxStudents: 10000, maxTeachers: 1000, maxStorage: 52428800 },
    };

    const limits = planLimits[subscriptionPlan] || planLimits.FREE;

    const tenant = await prisma.tenant.create({
      data: {
        name,
        slug,
        email,
        phone,
        address,
        subscriptionPlan,
        subscriptionStatus: 'TRIAL',
        ...limits,
      },
    });

    return tenant;
  }

  async getAllTenants(filters, page, pageSize) {
    const skip = (page - 1) * pageSize;

    const where = {};

    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive === 'true';
    }

    if (filters.subscriptionPlan) {
      where.subscriptionPlan = filters.subscriptionPlan;
    }

    if (filters.subscriptionStatus) {
      where.subscriptionStatus = filters.subscriptionStatus;
    }

    if (filters.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const [tenants, total] = await Promise.all([
      prisma.tenant.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.tenant.count({ where }),
    ]);

    return { tenants, total };
  }

  async getTenantById(tenantId) {
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        _count: {
          select: {
            users: true,
            students: true,
            teachers: true,
            classes: true,
          },
        },
      },
    });

    if (!tenant) {
      throw new AppError('School not found', 404);
    }

    return tenant;
  }

  async updateTenant(tenantId, data) {
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) {
      throw new AppError('School not found', 404);
    }

    const updated = await prisma.tenant.update({
      where: { id: tenantId },
      data,
    });

    return updated;
  }

  async deleteTenant(tenantId) {
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) {
      throw new AppError('School not found', 404);
    }

    // Soft delete - just deactivate
    await prisma.tenant.update({
      where: { id: tenantId },
      data: { isActive: false },
    });

    return true;
  }

  async getTenantStats(tenantId) {
    const [
      totalStudents,
      totalTeachers,
      totalClasses,
      activeStudents,
      totalRevenue,
      pendingFees,
    ] = await Promise.all([
      prisma.student.count({ where: { tenantId } }),
      prisma.teacher.count({ where: { tenantId } }),
      prisma.class.count({ where: { tenantId } }),
      prisma.student.count({ where: { tenantId, status: 'ACTIVE' } }),
      prisma.payment.aggregate({
        where: { tenantId, status: 'COMPLETED' },
        _sum: { amount: true },
      }),
      prisma.studentFee.aggregate({
        where: { tenantId, status: 'PENDING' },
        _sum: { amountDue: true },
      }),
    ]);

    return {
      totalStudents,
      totalTeachers,
      totalClasses,
      activeStudents,
      totalRevenue: totalRevenue._sum.amount || 0,
      pendingFees: pendingFees._sum.amountDue || 0,
    };
  }
}

module.exports = new TenantService();
