const { PrismaClient } = require('@prisma/client');
const AppError = require('../../utils/AppError');

const prisma = new PrismaClient();

class LMSService {
  // ============================================
  // COURSE MANAGEMENT
  // ============================================

  async createCourse(tenantId, teacherId, data) {
    try {
      return await prisma.course.create({
        data: {
          tenantId,
          subjectId: data.subjectId,
          teacherId,
          title: data.title,
          description: data.description || null,
          thumbnail: data.thumbnail || null,
          isPublished: data.isPublished || false,
        },
        include: {
          subject: true,
          teacher: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      });
    } catch (error) {
      throw new AppError('Failed to create course', 500, error.message);
    }
  }

  async getCourses(tenantId, options = {}) {
    try {
      const {
        page = 1,
        limit = 20,
        subjectId = null,
        teacherId = null,
        isPublished = null,
        search = '',
      } = options;

      const skip = (page - 1) * limit;
      const where = { tenantId };

      if (subjectId) where.subjectId = subjectId;
      if (teacherId) where.teacherId = teacherId;
      if (isPublished !== null) where.isPublished = isPublished;
      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ];
      }

      const [courses, total] = await Promise.all([
        prisma.course.findMany({
          where,
          include: {
            subject: true,
            teacher: {
              include: {
                user: {
                  select: {
                    firstName: true,
                    lastName: true,
                  },
                },
              },
            },
            _count: {
              select: {
                lessons: true,
                assignments: true,
              },
            },
          },
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.course.count({ where }),
      ]);

      return {
        data: courses,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new AppError('Failed to fetch courses', 500, error.message);
    }
  }

  async getCourseById(tenantId, courseId) {
    try {
      const course = await prisma.course.findFirst({
        where: { id: courseId, tenantId },
        include: {
          subject: true,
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
          lessons: {
            orderBy: { order: 'asc' },
          },
          assignments: {
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      if (!course) {
        throw new AppError('Course not found', 404);
      }

      return course;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to fetch course', 500, error.message);
    }
  }

  async updateCourse(tenantId, courseId, data) {
    try {
      const course = await prisma.course.findFirst({
        where: { id: courseId, tenantId },
      });

      if (!course) {
        throw new AppError('Course not found', 404);
      }

      return await prisma.course.update({
        where: { id: courseId },
        data: {
          title: data.title || course.title,
          description: data.description !== undefined ? data.description : course.description,
          thumbnail: data.thumbnail !== undefined ? data.thumbnail : course.thumbnail,
          isPublished: data.isPublished !== undefined ? data.isPublished : course.isPublished,
        },
        include: {
          subject: true,
          teacher: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to update course', 500, error.message);
    }
  }

  async deleteCourse(tenantId, courseId) {
    try {
      const course = await prisma.course.findFirst({
        where: { id: courseId, tenantId },
      });

      if (!course) {
        throw new AppError('Course not found', 404);
      }

      await prisma.course.delete({
        where: { id: courseId },
      });

      return { message: 'Course deleted successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to delete course', 500, error.message);
    }
  }

  // ============================================
  // LESSON MANAGEMENT
  // ============================================

  async createLesson(tenantId, data) {
    try {
      // Verify course belongs to tenant
      const course = await prisma.course.findFirst({
        where: { id: data.courseId, tenantId },
      });

      if (!course) {
        throw new AppError('Course not found', 404);
      }

      return await prisma.lesson.create({
        data: {
          tenantId,
          courseId: data.courseId,
          title: data.title,
          content: data.content || null,
          type: data.type,
          fileUrl: data.fileUrl || null,
          duration: data.duration || null,
          order: data.order || 0,
          isPublished: data.isPublished || false,
        },
        include: {
          course: {
            select: {
              title: true,
              subject: true,
            },
          },
        },
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to create lesson', 500, error.message);
    }
  }

  async getLessons(tenantId, courseId) {
    try {
      return await prisma.lesson.findMany({
        where: { tenantId, courseId },
        orderBy: { order: 'asc' },
      });
    } catch (error) {
      throw new AppError('Failed to fetch lessons', 500, error.message);
    }
  }

  async updateLesson(tenantId, lessonId, data) {
    try {
      const lesson = await prisma.lesson.findFirst({
        where: { id: lessonId, tenantId },
      });

      if (!lesson) {
        throw new AppError('Lesson not found', 404);
      }

      return await prisma.lesson.update({
        where: { id: lessonId },
        data,
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to update lesson', 500, error.message);
    }
  }

  // ============================================
  // ASSIGNMENT MANAGEMENT
  // ============================================

  async createAssignment(tenantId, data) {
    try {
      const course = await prisma.course.findFirst({
        where: { id: data.courseId, tenantId },
      });

      if (!course) {
        throw new AppError('Course not found', 404);
      }

      return await prisma.assignment.create({
        data: {
          tenantId,
          courseId: data.courseId,
          title: data.title,
          description: data.description || null,
          dueDate: new Date(data.dueDate),
          totalMarks: data.totalMarks || 100,
          fileUrl: data.fileUrl || null,
        },
        include: {
          course: {
            select: {
              title: true,
              subject: true,
            },
          },
        },
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to create assignment', 500, error.message);
    }
  }

  async getAssignments(tenantId, options = {}) {
    try {
      const { courseId, page = 1, limit = 20 } = options;
      const skip = (page - 1) * limit;

      const where = { tenantId };
      if (courseId) where.courseId = courseId;

      const [assignments, total] = await Promise.all([
        prisma.assignment.findMany({
          where,
          include: {
            course: {
              select: {
                title: true,
                subject: true,
              },
            },
            _count: {
              select: {
                submissions: true,
              },
            },
          },
          skip,
          take: limit,
          orderBy: { dueDate: 'desc' },
        }),
        prisma.assignment.count({ where }),
      ]);

      return {
        data: assignments,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new AppError('Failed to fetch assignments', 500, error.message);
    }
  }

  async getAssignmentById(tenantId, assignmentId) {
    try {
      const assignment = await prisma.assignment.findFirst({
        where: { id: assignmentId, tenantId },
        include: {
          course: {
            include: {
              subject: true,
              teacher: {
                include: {
                  user: {
                    select: {
                      firstName: true,
                      lastName: true,
                    },
                  },
                },
              },
            },
          },
          submissions: {
            include: {
              student: {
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
          },
        },
      });

      if (!assignment) {
        throw new AppError('Assignment not found', 404);
      }

      return assignment;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to fetch assignment', 500, error.message);
    }
  }

  // ============================================
  // ASSIGNMENT SUBMISSION
  // ============================================

  async submitAssignment(tenantId, studentId, data) {
    try {
      const { assignmentId, content, fileUrl } = data;

      // Verify assignment exists
      const assignment = await prisma.assignment.findFirst({
        where: { id: assignmentId, tenantId },
      });

      if (!assignment) {
        throw new AppError('Assignment not found', 404);
      }

      // Check if already submitted
      const existing = await prisma.assignmentSubmission.findFirst({
        where: { assignmentId, studentId },
      });

      if (existing) {
        throw new AppError('Assignment already submitted', 409);
      }

      // Determine if submission is late
      const now = new Date();
      const isLate = now > assignment.dueDate;

      return await prisma.assignmentSubmission.create({
        data: {
          tenantId,
          assignmentId,
          studentId,
          content: content || null,
          fileUrl: fileUrl || null,
          status: isLate ? 'LATE' : 'SUBMITTED',
          submittedAt: now,
        },
        include: {
          assignment: {
            select: {
              title: true,
              totalMarks: true,
            },
          },
        },
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to submit assignment', 500, error.message);
    }
  }

  async gradeSubmission(tenantId, submissionId, data) {
    try {
      const submission = await prisma.assignmentSubmission.findFirst({
        where: { id: submissionId, tenantId },
      });

      if (!submission) {
        throw new AppError('Submission not found', 404);
      }

      return await prisma.assignmentSubmission.update({
        where: { id: submissionId },
        data: {
          marksObtained: data.marksObtained,
          feedback: data.feedback || null,
          status: 'GRADED',
          gradedAt: new Date(),
        },
        include: {
          student: {
            include: {
              user: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
          assignment: true,
        },
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to grade submission', 500, error.message);
    }
  }

  async getStudentSubmissions(tenantId, studentId) {
    try {
      return await prisma.assignmentSubmission.findMany({
        where: { tenantId, studentId },
        include: {
          assignment: {
            include: {
              course: {
                select: {
                  title: true,
                  subject: true,
                },
              },
            },
          },
        },
        orderBy: { submittedAt: 'desc' },
      });
    } catch (error) {
      throw new AppError('Failed to fetch submissions', 500, error.message);
    }
  }
}

module.exports = new LMSService();
