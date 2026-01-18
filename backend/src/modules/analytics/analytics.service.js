const { PrismaClient } = require('@prisma/client');
const AppError = require('../../utils/AppError');

const prisma = new PrismaClient();

class AnalyticsService {
  async getDashboardStats(tenantId) {
    try {
      const [
        totalStudents,
        activeStudents,
        totalTeachers,
        activeTeachers,
        totalClasses,
        totalCourses,
        totalRevenue,
        pendingFees,
      ] = await Promise.all([
        prisma.student.count({ where: { tenantId } }),
        prisma.student.count({ where: { tenantId, status: 'ACTIVE' } }),
        prisma.teacher.count({ where: { tenantId } }),
        prisma.teacher.count({ where: { tenantId, status: 'ACTIVE' } }),
        prisma.class.count({ where: { tenantId } }),
        prisma.course.count({ where: { tenantId } }),
        prisma.payment.aggregate({
          where: { tenantId, status: 'COMPLETED' },
          _sum: { amount: true },
        }),
        prisma.studentFee.aggregate({
          where: {
            tenantId,
            status: { in: ['PENDING', 'PARTIALLY_PAID', 'OVERDUE'] },
          },
          _sum: { amountDue: true, amountPaid: true },
        }),
      ]);

      return {
        students: {
          total: totalStudents,
          active: activeStudents,
        },
        teachers: {
          total: totalTeachers,
          active: activeTeachers,
        },
        classes: totalClasses,
        courses: totalCourses,
        finance: {
          totalRevenue: totalRevenue._sum.amount || 0,
          pendingAmount:
            (pendingFees._sum.amountDue || 0) - (pendingFees._sum.amountPaid || 0),
        },
      };
    } catch (error) {
      throw new AppError('Failed to fetch dashboard stats', 500, error.message);
    }
  }

  async getStudentAnalytics(tenantId) {
    try {
      const students = await prisma.student.groupBy({
        by: ['status'],
        where: { tenantId },
        _count: true,
      });

      const byClass = await prisma.student.groupBy({
        by: ['classId'],
        where: { tenantId },
        _count: true,
      });

      const classDetails = await prisma.class.findMany({
        where: {
          id: { in: byClass.map((c) => c.classId) },
        },
        select: { id: true, name: true, arm: true },
      });

      const classDistribution = byClass.map((item) => {
        const classInfo = classDetails.find((c) => c.id === item.classId);
        return {
          class: classInfo ? `${classInfo.name}${classInfo.arm ? ' ' + classInfo.arm : ''}` : 'Unknown',
          count: item._count,
        };
      });

      return {
        byStatus: students.map((s) => ({ status: s.status, count: s._count })),
        byClass: classDistribution,
      };
    } catch (error) {
      throw new AppError('Failed to fetch student analytics', 500, error.message);
    }
  }

  async getTeacherAnalytics(tenantId) {
    try {
      const teachers = await prisma.teacher.groupBy({
        by: ['status'],
        where: { tenantId },
        _count: true,
      });

      const subjectAssignments = await prisma.classSubject.groupBy({
        by: ['teacherId'],
        where: {
          tenantId,
          teacherId: { not: null },
        },
        _count: true,
      });

      return {
        byStatus: teachers.map((t) => ({ status: t.status, count: t._count })),
        subjectLoad: {
          averageSubjectsPerTeacher:
            subjectAssignments.length > 0
              ? (
                  subjectAssignments.reduce((acc, curr) => acc + curr._count, 0) /
                  subjectAssignments.length
                ).toFixed(2)
              : 0,
          totalAssignments: subjectAssignments.reduce(
            (acc, curr) => acc + curr._count,
            0
          ),
        },
      };
    } catch (error) {
      throw new AppError('Failed to fetch teacher analytics', 500, error.message);
    }
  }

  async getAcademicPerformance(tenantId, termId = null) {
    try {
      const where = { tenantId };
      if (termId) {
        where.exam = { termId };
      }

      const results = await prisma.examResult.findMany({
        where,
        include: {
          exam: {
            include: {
              classSubject: {
                include: {
                  subject: true,
                },
              },
            },
          },
        },
      });

      if (results.length === 0) {
        return {
          averagePerformance: 0,
          gradeDistribution: [],
          subjectPerformance: [],
        };
      }

      // Grade distribution
      const gradeCount = results.reduce((acc, result) => {
        acc[result.grade] = (acc[result.grade] || 0) + 1;
        return acc;
      }, {});

      const gradeDistribution = Object.entries(gradeCount).map(([grade, count]) => ({
        grade,
        count,
      }));

      // Subject performance
      const subjectPerformance = {};
      results.forEach((result) => {
        const subjectId = result.exam.classSubject.subjectId;
        const subjectName = result.exam.classSubject.subject.name;

        if (!subjectPerformance[subjectId]) {
          subjectPerformance[subjectId] = {
            subject: subjectName,
            totalMarks: 0,
            count: 0,
          };
        }

        subjectPerformance[subjectId].totalMarks += result.marksObtained;
        subjectPerformance[subjectId].count += 1;
      });

      const subjectPerformanceArray = Object.values(subjectPerformance).map((sp) => ({
        subject: sp.subject,
        averageMarks: (sp.totalMarks / sp.count).toFixed(2),
      }));

      // Overall average
      const totalMarks = results.reduce((acc, r) => acc + r.marksObtained, 0);
      const averagePerformance = (totalMarks / results.length).toFixed(2);

      return {
        averagePerformance,
        gradeDistribution,
        subjectPerformance: subjectPerformanceArray,
      };
    } catch (error) {
      throw new AppError('Failed to fetch academic performance', 500, error.message);
    }
  }

  async getAttendanceAnalytics(tenantId, startDate, endDate) {
    try {
      const where = { tenantId };
      if (startDate && endDate) {
        where.date = {
          gte: new Date(startDate),
          lte: new Date(endDate),
        };
      }

      const attendance = await prisma.attendance.groupBy({
        by: ['status'],
        where,
        _count: true,
      });

      const total = attendance.reduce((acc, curr) => acc + curr._count, 0);

      return {
        total,
        byStatus: attendance.map((a) => ({
          status: a.status,
          count: a._count,
          percentage: total > 0 ? ((a._count / total) * 100).toFixed(2) : 0,
        })),
      };
    } catch (error) {
      throw new AppError('Failed to fetch attendance analytics', 500, error.message);
    }
  }

  async getFinanceAnalytics(tenantId) {
    try {
      const [revenue, fees, payments] = await Promise.all([
        prisma.payment.aggregate({
          where: { tenantId, status: 'COMPLETED' },
          _sum: { amount: true },
          _count: true,
        }),
        prisma.studentFee.aggregate({
          where: { tenantId },
          _sum: { amountDue: true, amountPaid: true },
        }),
        prisma.payment.groupBy({
          by: ['method'],
          where: { tenantId, status: 'COMPLETED' },
          _sum: { amount: true },
          _count: true,
        }),
      ]);

      const totalDue = fees._sum.amountDue || 0;
      const totalPaid = fees._sum.amountPaid || 0;
      const collectionRate = totalDue > 0 ? ((totalPaid / totalDue) * 100).toFixed(2) : 0;

      return {
        totalRevenue: revenue._sum.amount || 0,
        totalPayments: revenue._count,
        totalDue,
        totalPaid,
        collectionRate,
        paymentMethods: payments.map((p) => ({
          method: p.method,
          amount: p._sum.amount || 0,
          count: p._count,
        })),
      };
    } catch (error) {
      throw new AppError('Failed to fetch finance analytics', 500, error.message);
    }
  }
}

module.exports = new AnalyticsService();
