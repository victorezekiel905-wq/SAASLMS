const { PrismaClient } = require('@prisma/client');
const AppError = require('../../utils/AppError');

const prisma = new PrismaClient();

class ExamService {
  async createExam(tenantId, data) {
    try {
      return await prisma.exam.create({
        data: {
          tenantId,
          termId: data.termId,
          classSubjectId: data.classSubjectId,
          name: data.name,
          type: data.type,
          totalMarks: parseInt(data.totalMarks),
          passingMarks: parseInt(data.passingMarks),
          date: data.date ? new Date(data.date) : null,
        },
        include: {
          term: true,
          classSubject: {
            include: {
              subject: true,
              class: true,
            },
          },
        },
      });
    } catch (error) {
      throw new AppError('Failed to create exam', 500, error.message);
    }
  }

  async getExams(tenantId, options = {}) {
    try {
      const { termId, classSubjectId, page = 1, limit = 20 } = options;
      const skip = (page - 1) * limit;
      const where = { tenantId };
      if (termId) where.termId = termId;
      if (classSubjectId) where.classSubjectId = classSubjectId;

      const [exams, total] = await Promise.all([
        prisma.exam.findMany({
          where,
          include: {
            term: true,
            classSubject: {
              include: {
                subject: true,
                class: true,
              },
            },
            _count: {
              select: { results: true },
            },
          },
          skip,
          take: limit,
          orderBy: { date: 'desc' },
        }),
        prisma.exam.count({ where }),
      ]);

      return {
        data: exams,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      };
    } catch (error) {
      throw new AppError('Failed to fetch exams', 500, error.message);
    }
  }

  async getExamById(tenantId, examId) {
    try {
      const exam = await prisma.exam.findFirst({
        where: { id: examId, tenantId },
        include: {
          term: true,
          classSubject: {
            include: {
              subject: true,
              class: true,
            },
          },
          results: {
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
          },
        },
      });

      if (!exam) {
        throw new AppError('Exam not found', 404);
      }

      return exam;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to fetch exam', 500, error.message);
    }
  }

  async recordExamResult(tenantId, data) {
    try {
      const { examId, studentId, marksObtained, remarks } = data;

      const exam = await prisma.exam.findFirst({
        where: { id: examId, tenantId },
      });

      if (!exam) throw new AppError('Exam not found', 404);

      const student = await prisma.student.findFirst({
        where: { id: studentId, tenantId },
      });

      if (!student) throw new AppError('Student not found', 404);

      // Calculate grade
      const percentage = (parseFloat(marksObtained) / exam.totalMarks) * 100;
      let grade = 'F';
      if (percentage >= 90) grade = 'A';
      else if (percentage >= 80) grade = 'B';
      else if (percentage >= 70) grade = 'C';
      else if (percentage >= 60) grade = 'D';
      else if (percentage >= 50) grade = 'E';

      // Check if result already exists
      const existing = await prisma.examResult.findFirst({
        where: { examId, studentId },
      });

      if (existing) {
        return await prisma.examResult.update({
          where: { id: existing.id },
          data: {
            marksObtained: parseFloat(marksObtained),
            grade,
            remarks: remarks || null,
          },
          include: {
            exam: true,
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

      return await prisma.examResult.create({
        data: {
          tenantId,
          examId,
          studentId,
          marksObtained: parseFloat(marksObtained),
          grade,
          remarks: remarks || null,
        },
        include: {
          exam: true,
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
      throw new AppError('Failed to record exam result', 500, error.message);
    }
  }

  async getStudentResults(tenantId, studentId, termId = null) {
    try {
      const where = { tenantId, studentId };
      if (termId) {
        where.exam = { termId };
      }

      return await prisma.examResult.findMany({
        where,
        include: {
          exam: {
            include: {
              term: true,
              classSubject: {
                include: {
                  subject: true,
                },
              },
            },
          },
        },
        orderBy: {
          exam: {
            date: 'desc',
          },
        },
      });
    } catch (error) {
      throw new AppError('Failed to fetch student results', 500, error.message);
    }
  }

  async getExamStatistics(tenantId, examId) {
    try {
      const results = await prisma.examResult.findMany({
        where: {
          tenantId,
          examId,
        },
      });

      if (results.length === 0) {
        return {
          examId,
          totalStudents: 0,
          averageMarks: 0,
          highestMarks: 0,
          lowestMarks: 0,
          passRate: 0,
        };
      }

      const exam = await prisma.exam.findUnique({
        where: { id: examId },
      });

      const marks = results.map((r) => r.marksObtained);
      const passedStudents = results.filter((r) => r.marksObtained >= exam.passingMarks).length;

      return {
        examId,
        totalStudents: results.length,
        averageMarks: (marks.reduce((a, b) => a + b, 0) / results.length).toFixed(2),
        highestMarks: Math.max(...marks),
        lowestMarks: Math.min(...marks),
        passRate: ((passedStudents / results.length) * 100).toFixed(2),
      };
    } catch (error) {
      throw new AppError('Failed to fetch exam statistics', 500, error.message);
    }
  }
}

module.exports = new ExamService();
