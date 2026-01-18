const { verifyAccessToken } = require('../utils/jwt');
const { errorResponse } = require('../utils/response');
const prisma = require('../config/database');
const AppError = require('../utils/AppError');

const authenticate = async (req, res, next) => {
  try {
    // Extract token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 401, 'No token provided');
    }

    const token = authHeader.split(' ')[1];

    // Verify token
    const decoded = verifyAccessToken(token);
    
    if (!decoded) {
      return errorResponse(res, 401, 'Invalid or expired token');
    }

    // Fetch user from database with related data
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        tenant: true,
        student: true,
        teacher: true,
      },
    });

    if (!user) {
      return errorResponse(res, 401, 'User not found');
    }

    if (!user.isActive) {
      return errorResponse(res, 403, 'Account is deactivated');
    }

    // Build comprehensive user context
    req.user = {
      id: user.id,
      userId: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      tenantId: user.tenantId,
      isActive: user.isActive,
      tenant: user.tenant,
    };

    // Add student/teacher specific IDs if applicable
    if (user.student) {
      req.user.studentId = user.student.id;
    }

    if (user.teacher) {
      req.user.teacherId = user.teacher.id;
    }

    // Legacy compatibility
    req.userId = user.id;
    req.userRole = user.role;
    req.tenantId = user.tenantId;

    // Set global tenant context for Prisma middleware
    global.currentTenantId = user.tenantId;

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = authenticate;
