const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const AppError = require('../../utils/AppError');
const config = require('../../config');

const prisma = new PrismaClient();

class TeacherService {
  /**
   * Create a new teacher
   */
  async createTeacher(tenantId, data) {
    try {
      // Check if employee number already exists
      const existingEmployee = await prisma.teacher.findUnique({
        where: { employeeNumber: data.employeeNumber },
      });

      if (existingEmployee) {
        throw new AppError('Employee number already exists', 409);
      }

      // Check if email already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: data.email },
      });

      if (existingUser) {
        throw new AppError('Email already registered', 409);
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(data.password, config.bcryptRounds);

      // Create user and teacher in transaction
      const result = await prisma.$transaction(async (tx) => {
        // Create user account
        const user = await tx.user.create({
          data: {
            tenantId,
            email: data.email,
            password: hashedPassword,
            firstName: data.firstName,
            lastName: data.lastName,
            phone: data.phone || null,
            role: 'TEACHER',
            isActive: true,
          },
        });

        // Create teacher profile
        const teacher = await tx.teacher.create({
          data: {
            tenantId,
            userId: user.id,
            employeeNumber: data.employeeNumber,
            qualification: data.qualification || null,
            specialization: data.specialization || null,
            dateOfJoining: data.dateOfJoining ? new Date(data.dateOfJoining) : new Date(),
            status: 'ACTIVE',
          },
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                role: true,
                isActive: true,
              },
            },
          },
        });

        return teacher;
      });

      return result;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to create teacher', 500, error.message);
    }
  }

  /**
   * Get all teachers for a tenant with pagination
   */
  async getTeachers(tenantId, options = {}) {
    try {
      const {
        page = 1,
        limit = 20,
        search = '',
        status = null,
        sortBy = 'createdAt',
        sortOrder = 'desc',
      } = options;

      const skip = (page - 1) * limit;

      // Build where clause
      const where = { tenantId };

      if (status) {
        where.status = status;
      }

      if (search) {
        where.OR = [
          { user: { firstName: { contains: search, mode: 'insensitive' } } },
          { user: { lastName: { contains: search, mode: 'insensitive' } } },
          { user: { email: { contains: search, mode: 'insensitive' } } },
          { employeeNumber: { contains: search, mode: 'insensitive' } },
        ];
      }

      // Execute query with pagination
      const [teachers, total] = await Promise.all([
        prisma.teacher.findMany({
          where,
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                avatar: true,
                isActive: true,
                lastLogin: true,
              },
            },
            subjects: {
              include: {
                subject: true,
                class: true,
              },
            },
          },
          skip,
          take: limit,
          orderBy: { [sortBy]: sortOrder },
        }),
        prisma.teacher.count({ where }),
      ]);

      return {
        data: teachers,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new AppError('Failed to fetch teachers', 500, error.message);
    }
  }

  /**
   * Get teacher by ID
   */
  async getTeacherById(tenantId, teacherId) {
    try {
      const teacher = await prisma.teacher.findFirst({
        where: {
          id: teacherId,
          tenantId,
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              phone: true,
              avatar: true,
              isActive: true,
              lastLogin: true,
              createdAt: true,
            },
          },
          subjects: {
            include: {
              subject: {
                select: {
                  id: true,
                  name: true,
                  code: true,
                },
              },
              class: {
                select: {
                  id: true,
                  name: true,
                  arm: true,
                },
              },
            },
          },
          courses: {
            include: {
              subject: true,
            },
          },
        },
      });

      if (!teacher) {
        throw new AppError('Teacher not found', 404);
      }

      return teacher;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to fetch teacher', 500, error.message);
    }
  }

  /**
   * Update teacher
   */
  async updateTeacher(tenantId, teacherId, data) {
    try {
      // Verify teacher exists and belongs to tenant
      const existingTeacher = await prisma.teacher.findFirst({
        where: { id: teacherId, tenantId },
        include: { user: true },
      });

      if (!existingTeacher) {
        throw new AppError('Teacher not found', 404);
      }

      // Update in transaction
      const result = await prisma.$transaction(async (tx) => {
        // Update user data if provided
        if (data.firstName || data.lastName || data.phone || data.email) {
          const userUpdate = {};
          if (data.firstName) userUpdate.firstName = data.firstName;
          if (data.lastName) userUpdate.lastName = data.lastName;
          if (data.phone) userUpdate.phone = data.phone;
          if (data.email && data.email !== existingTeacher.user.email) {
            // Check email uniqueness
            const emailExists = await tx.user.findUnique({
              where: { email: data.email },
            });
            if (emailExists) {
              throw new AppError('Email already in use', 409);
            }
            userUpdate.email = data.email;
          }

          await tx.user.update({
            where: { id: existingTeacher.userId },
            data: userUpdate,
          });
        }

        // Update teacher data
        const teacherUpdate = {};
        if (data.qualification) teacherUpdate.qualification = data.qualification;
        if (data.specialization) teacherUpdate.specialization = data.specialization;
        if (data.status) teacherUpdate.status = data.status;
        if (data.dateOfJoining) teacherUpdate.dateOfJoining = new Date(data.dateOfJoining);

        const updatedTeacher = await tx.teacher.update({
          where: { id: teacherId },
          data: teacherUpdate,
          include: {
            user: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                isActive: true,
              },
            },
          },
        });

        return updatedTeacher;
      });

      return result;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to update teacher', 500, error.message);
    }
  }

  /**
   * Delete teacher (soft delete by deactivating)
   */
  async deleteTeacher(tenantId, teacherId) {
    try {
      const teacher = await prisma.teacher.findFirst({
        where: { id: teacherId, tenantId },
      });

      if (!teacher) {
        throw new AppError('Teacher not found', 404);
      }

      // Soft delete: deactivate user and set status to TERMINATED
      await prisma.$transaction([
        prisma.user.update({
          where: { id: teacher.userId },
          data: { isActive: false },
        }),
        prisma.teacher.update({
          where: { id: teacherId },
          data: { status: 'TERMINATED' },
        }),
      ]);

      return { message: 'Teacher deleted successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to delete teacher', 500, error.message);
    }
  }

  /**
   * Assign subject to teacher
   */
  async assignSubject(tenantId, teacherId, classSubjectId) {
    try {
      // Verify teacher exists
      const teacher = await prisma.teacher.findFirst({
        where: { id: teacherId, tenantId },
      });

      if (!teacher) {
        throw new AppError('Teacher not found', 404);
      }

      // Verify class-subject exists
      const classSubject = await prisma.classSubject.findFirst({
        where: { id: classSubjectId, tenantId },
      });

      if (!classSubject) {
        throw new AppError('Class-Subject not found', 404);
      }

      // Assign teacher to class-subject
      const updated = await prisma.classSubject.update({
        where: { id: classSubjectId },
        data: { teacherId },
        include: {
          subject: true,
          class: true,
          teacher: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
        },
      });

      return updated;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to assign subject', 500, error.message);
    }
  }

  /**
   * Get teacher statistics
   */
  async getTeacherStats(tenantId, teacherId) {
    try {
      const teacher = await prisma.teacher.findFirst({
        where: { id: teacherId, tenantId },
      });

      if (!teacher) {
        throw new AppError('Teacher not found', 404);
      }

      const [subjectsCount, coursesCount, studentsCount] = await Promise.all([
        prisma.classSubject.count({
          where: { teacherId, tenantId },
        }),
        prisma.course.count({
          where: { teacherId, tenantId },
        }),
        prisma.classSubject.findMany({
          where: { teacherId, tenantId },
          include: {
            class: {
              include: {
                students: true,
              },
            },
          },
        }).then(classSubjects => {
          const uniqueStudents = new Set();
          classSubjects.forEach(cs => {
            cs.class.students.forEach(student => uniqueStudents.add(student.id));
          });
          return uniqueStudents.size;
        }),
      ]);

      return {
        teacherId,
        subjectsCount,
        coursesCount,
        studentsCount,
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to fetch teacher stats', 500, error.message);
    }
  }
}

module.exports = new TeacherService();
