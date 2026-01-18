const { PrismaClient } = require('@prisma/client');
const AppError = require('../../utils/AppError');

const prisma = new PrismaClient();

class AcademicService {
  // ============================================
  // ACADEMIC YEAR MANAGEMENT
  // ============================================

  async createAcademicYear(tenantId, data) {
    try {
      // Check if name already exists
      const existing = await prisma.academicYear.findFirst({
        where: { tenantId, name: data.name },
      });

      if (existing) {
        throw new AppError('Academic year with this name already exists', 409);
      }

      const academicYear = await prisma.academicYear.create({
        data: {
          tenantId,
          name: data.name,
          startDate: new Date(data.startDate),
          endDate: new Date(data.endDate),
          isCurrent: data.isCurrent || false,
        },
      });

      // If set as current, unset other years
      if (data.isCurrent) {
        await prisma.academicYear.updateMany({
          where: {
            tenantId,
            id: { not: academicYear.id },
          },
          data: { isCurrent: false },
        });
      }

      return academicYear;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to create academic year', 500, error.message);
    }
  }

  async getAcademicYears(tenantId) {
    try {
      return await prisma.academicYear.findMany({
        where: { tenantId },
        include: {
          terms: true,
          _count: {
            select: { classes: true },
          },
        },
        orderBy: { startDate: 'desc' },
      });
    } catch (error) {
      throw new AppError('Failed to fetch academic years', 500, error.message);
    }
  }

  async getCurrentAcademicYear(tenantId) {
    try {
      const academicYear = await prisma.academicYear.findFirst({
        where: { tenantId, isCurrent: true },
        include: { terms: true },
      });

      if (!academicYear) {
        throw new AppError('No current academic year set', 404);
      }

      return academicYear;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to fetch current academic year', 500, error.message);
    }
  }

  // ============================================
  // TERM MANAGEMENT
  // ============================================

  async createTerm(tenantId, data) {
    try {
      const term = await prisma.term.create({
        data: {
          tenantId,
          academicYearId: data.academicYearId,
          name: data.name,
          startDate: new Date(data.startDate),
          endDate: new Date(data.endDate),
          isCurrent: data.isCurrent || false,
        },
        include: { academicYear: true },
      });

      // If set as current, unset other terms in same academic year
      if (data.isCurrent) {
        await prisma.term.updateMany({
          where: {
            tenantId,
            academicYearId: data.academicYearId,
            id: { not: term.id },
          },
          data: { isCurrent: false },
        });
      }

      return term;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to create term', 500, error.message);
    }
  }

  async getTerms(tenantId, academicYearId) {
    try {
      const where = { tenantId };
      if (academicYearId) {
        where.academicYearId = academicYearId;
      }

      return await prisma.term.findMany({
        where,
        include: { academicYear: true },
        orderBy: { startDate: 'asc' },
      });
    } catch (error) {
      throw new AppError('Failed to fetch terms', 500, error.message);
    }
  }

  // ============================================
  // CLASS MANAGEMENT
  // ============================================

  async createClass(tenantId, data) {
    try {
      // Check if class already exists
      const existing = await prisma.class.findFirst({
        where: {
          tenantId,
          academicYearId: data.academicYearId,
          name: data.name,
          arm: data.arm || null,
        },
      });

      if (existing) {
        throw new AppError('Class with this name and arm already exists', 409);
      }

      return await prisma.class.create({
        data: {
          tenantId,
          academicYearId: data.academicYearId,
          name: data.name,
          arm: data.arm || null,
          capacity: data.capacity || 40,
        },
        include: { academicYear: true },
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to create class', 500, error.message);
    }
  }

  async getClasses(tenantId, options = {}) {
    try {
      const { academicYearId, page = 1, limit = 50 } = options;
      const skip = (page - 1) * limit;

      const where = { tenantId };
      if (academicYearId) {
        where.academicYearId = academicYearId;
      }

      const [classes, total] = await Promise.all([
        prisma.class.findMany({
          where,
          include: {
            academicYear: true,
            _count: {
              select: {
                students: true,
                subjects: true,
              },
            },
          },
          skip,
          take: limit,
          orderBy: { name: 'asc' },
        }),
        prisma.class.count({ where }),
      ]);

      return {
        data: classes,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new AppError('Failed to fetch classes', 500, error.message);
    }
  }

  async getClassById(tenantId, classId) {
    try {
      const classData = await prisma.class.findFirst({
        where: { id: classId, tenantId },
        include: {
          academicYear: true,
          students: {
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
          subjects: {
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
        },
      });

      if (!classData) {
        throw new AppError('Class not found', 404);
      }

      return classData;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to fetch class', 500, error.message);
    }
  }

  // ============================================
  // SUBJECT MANAGEMENT
  // ============================================

  async createSubject(tenantId, data) {
    try {
      // Check if subject code already exists
      const existing = await prisma.subject.findFirst({
        where: { tenantId, code: data.code },
      });

      if (existing) {
        throw new AppError('Subject with this code already exists', 409);
      }

      return await prisma.subject.create({
        data: {
          tenantId,
          name: data.name,
          code: data.code,
          description: data.description || null,
        },
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to create subject', 500, error.message);
    }
  }

  async getSubjects(tenantId, options = {}) {
    try {
      const { page = 1, limit = 50, search = '' } = options;
      const skip = (page - 1) * limit;

      const where = { tenantId };
      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { code: { contains: search, mode: 'insensitive' } },
        ];
      }

      const [subjects, total] = await Promise.all([
        prisma.subject.findMany({
          where,
          include: {
            _count: {
              select: { classes: true, courses: true },
            },
          },
          skip,
          take: limit,
          orderBy: { name: 'asc' },
        }),
        prisma.subject.count({ where }),
      ]);

      return {
        data: subjects,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new AppError('Failed to fetch subjects', 500, error.message);
    }
  }

  // ============================================
  // CLASS-SUBJECT ASSIGNMENT
  // ============================================

  async assignSubjectToClass(tenantId, data) {
    try {
      // Check if already assigned
      const existing = await prisma.classSubject.findFirst({
        where: {
          classId: data.classId,
          subjectId: data.subjectId,
        },
      });

      if (existing) {
        throw new AppError('Subject already assigned to this class', 409);
      }

      return await prisma.classSubject.create({
        data: {
          tenantId,
          classId: data.classId,
          subjectId: data.subjectId,
          teacherId: data.teacherId || null,
        },
        include: {
          class: true,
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
      throw new AppError('Failed to assign subject to class', 500, error.message);
    }
  }

  // ============================================
  // TIMETABLE MANAGEMENT
  // ============================================

  async createTimetable(tenantId, data) {
    try {
      return await prisma.timetable.create({
        data: {
          tenantId,
          classId: data.classId,
          classSubjectId: data.classSubjectId,
          teacherId: data.teacherId || null,
          dayOfWeek: data.dayOfWeek,
          startTime: data.startTime,
          endTime: data.endTime,
          room: data.room || null,
        },
        include: {
          class: true,
          classSubject: {
            include: { subject: true },
          },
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
      throw new AppError('Failed to create timetable entry', 500, error.message);
    }
  }

  async getTimetable(tenantId, classId) {
    try {
      const timetable = await prisma.timetable.findMany({
        where: { tenantId, classId },
        include: {
          classSubject: {
            include: { subject: true },
          },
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
        orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
      });

      // Group by day of week
      const grouped = {
        MONDAY: [],
        TUESDAY: [],
        WEDNESDAY: [],
        THURSDAY: [],
        FRIDAY: [],
        SATURDAY: [],
        SUNDAY: [],
      };

      timetable.forEach((entry) => {
        grouped[entry.dayOfWeek].push(entry);
      });

      return grouped;
    } catch (error) {
      throw new AppError('Failed to fetch timetable', 500, error.message);
    }
  }

  async deleteTimetableEntry(tenantId, entryId) {
    try {
      const entry = await prisma.timetable.findFirst({
        where: { id: entryId, tenantId },
      });

      if (!entry) {
        throw new AppError('Timetable entry not found', 404);
      }

      await prisma.timetable.delete({
        where: { id: entryId },
      });

      return { message: 'Timetable entry deleted successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to delete timetable entry', 500, error.message);
    }
  }

  // ============================================
  // ATTENDANCE MANAGEMENT
  // ============================================

  async markAttendance(tenantId, data) {
    try {
      const { studentId, termId, date, status, remarks } = data;

      // Check if attendance already marked for this date
      const existing = await prisma.attendance.findFirst({
        where: {
          studentId,
          date: new Date(date),
        },
      });

      if (existing) {
        // Update existing attendance
        return await prisma.attendance.update({
          where: { id: existing.id },
          data: { status, remarks },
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
          },
        });
      }

      // Create new attendance record
      return await prisma.attendance.create({
        data: {
          tenantId,
          studentId,
          termId,
          date: new Date(date),
          status,
          remarks: remarks || null,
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
        },
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to mark attendance', 500, error.message);
    }
  }

  async getAttendance(tenantId, options) {
    try {
      const { classId, date, startDate, endDate } = options;

      const where = { tenantId };

      if (date) {
        where.date = new Date(date);
      } else if (startDate && endDate) {
        where.date = {
          gte: new Date(startDate),
          lte: new Date(endDate),
        };
      }

      if (classId) {
        where.student = {
          classId,
        };
      }

      return await prisma.attendance.findMany({
        where,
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
              class: true,
            },
          },
        },
        orderBy: { date: 'desc' },
      });
    } catch (error) {
      throw new AppError('Failed to fetch attendance', 500, error.message);
    }
  }

  async getStudentAttendanceStats(tenantId, studentId, termId) {
    try {
      const where = { tenantId, studentId };
      if (termId) {
        where.termId = termId;
      }

      const [total, present, absent, late, excused] = await Promise.all([
        prisma.attendance.count({ where }),
        prisma.attendance.count({ where: { ...where, status: 'PRESENT' } }),
        prisma.attendance.count({ where: { ...where, status: 'ABSENT' } }),
        prisma.attendance.count({ where: { ...where, status: 'LATE' } }),
        prisma.attendance.count({ where: { ...where, status: 'EXCUSED' } }),
      ]);

      const attendanceRate = total > 0 ? ((present + excused) / total) * 100 : 0;

      return {
        studentId,
        termId,
        total,
        present,
        absent,
        late,
        excused,
        attendanceRate: attendanceRate.toFixed(2),
      };
    } catch (error) {
      throw new AppError('Failed to fetch attendance stats', 500, error.message);
    }
  }
}

module.exports = new AcademicService();
