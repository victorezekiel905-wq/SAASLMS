const { PrismaClient } = require('@prisma/client');
const AppError = require('../../utils/AppError');
const { v4: uuidv4 } = require('uuid');

const prisma = new PrismaClient();

class FinanceService {
  // Fee Management
  async createFee(tenantId, data) {
    try {
      return await prisma.fee.create({
        data: {
          tenantId,
          name: data.name,
          type: data.type,
          amount: parseFloat(data.amount),
          description: data.description || null,
          isActive: data.isActive !== undefined ? data.isActive : true,
        },
      });
    } catch (error) {
      throw new AppError('Failed to create fee', 500, error.message);
    }
  }

  async getFees(tenantId, options = {}) {
    try {
      const { isActive, page = 1, limit = 50 } = options;
      const skip = (page - 1) * limit;
      const where = { tenantId };
      if (isActive !== undefined) where.isActive = isActive;

      const [fees, total] = await Promise.all([
        prisma.fee.findMany({ where, skip, take: limit, orderBy: { name: 'asc' } }),
        prisma.fee.count({ where }),
      ]);

      return {
        data: fees,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      };
    } catch (error) {
      throw new AppError('Failed to fetch fees', 500, error.message);
    }
  }

  // Student Fee Assignment
  async assignFeeToStudent(tenantId, data) {
    try {
      const { studentId, feeId, dueDate } = data;

      const fee = await prisma.fee.findFirst({
        where: { id: feeId, tenantId },
      });

      if (!fee) throw new AppError('Fee not found', 404);

      const student = await prisma.student.findFirst({
        where: { id: studentId, tenantId },
      });

      if (!student) throw new AppError('Student not found', 404);

      return await prisma.studentFee.create({
        data: {
          tenantId,
          studentId,
          feeId,
          amountDue: fee.amount,
          amountPaid: 0,
          dueDate: new Date(dueDate),
          status: 'PENDING',
        },
        include: {
          fee: true,
          student: {
            include: {
              user: {
                select: { firstName: true, lastName: true },
              },
            },
          },
        },
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to assign fee', 500, error.message);
    }
  }

  async getStudentFees(tenantId, studentId) {
    try {
      return await prisma.studentFee.findMany({
        where: { tenantId, studentId },
        include: {
          fee: true,
        },
        orderBy: { dueDate: 'asc' },
      });
    } catch (error) {
      throw new AppError('Failed to fetch student fees', 500, error.message);
    }
  }

  // Payment Processing
  async createPayment(tenantId, data) {
    try {
      const { studentId, amount, method, description } = data;

      const student = await prisma.student.findFirst({
        where: { id: studentId, tenantId },
      });

      if (!student) throw new AppError('Student not found', 404);

      const referenceNumber = `PAY-${Date.now()}-${uuidv4().substring(0, 8).toUpperCase()}`;

      const payment = await prisma.payment.create({
        data: {
          tenantId,
          studentId,
          amount: parseFloat(amount),
          method,
          status: 'COMPLETED',
          referenceNumber,
          description: description || null,
          paidAt: new Date(),
        },
        include: {
          student: {
            include: {
              user: {
                select: { firstName: true, lastName: true },
              },
            },
          },
        },
      });

      // Update student fees
      await this.updateStudentFees(tenantId, studentId, parseFloat(amount));

      return payment;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to create payment', 500, error.message);
    }
  }

  async updateStudentFees(tenantId, studentId, paymentAmount) {
    try {
      const pendingFees = await prisma.studentFee.findMany({
        where: {
          tenantId,
          studentId,
          status: { in: ['PENDING', 'PARTIALLY_PAID', 'OVERDUE'] },
        },
        orderBy: { dueDate: 'asc' },
      });

      let remainingAmount = paymentAmount;

      for (const fee of pendingFees) {
        if (remainingAmount <= 0) break;

        const balance = fee.amountDue - fee.amountPaid;
        const paymentForThisFee = Math.min(remainingAmount, balance);

        const newAmountPaid = fee.amountPaid + paymentForThisFee;
        const newStatus =
          newAmountPaid >= fee.amountDue
            ? 'PAID'
            : newAmountPaid > 0
            ? 'PARTIALLY_PAID'
            : fee.status;

        await prisma.studentFee.update({
          where: { id: fee.id },
          data: {
            amountPaid: newAmountPaid,
            status: newStatus,
          },
        });

        remainingAmount -= paymentForThisFee;
      }
    } catch (error) {
      throw new AppError('Failed to update student fees', 500, error.message);
    }
  }

  async getPayments(tenantId, options = {}) {
    try {
      const { studentId, page = 1, limit = 20 } = options;
      const skip = (page - 1) * limit;
      const where = { tenantId };
      if (studentId) where.studentId = studentId;

      const [payments, total] = await Promise.all([
        prisma.payment.findMany({
          where,
          include: {
            student: {
              include: {
                user: {
                  select: { firstName: true, lastName: true },
                },
              },
            },
          },
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.payment.count({ where }),
      ]);

      return {
        data: payments,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      };
    } catch (error) {
      throw new AppError('Failed to fetch payments', 500, error.message);
    }
  }

  async getFinancialSummary(tenantId) {
    try {
      const [totalRevenue, pendingFees, totalStudents] = await Promise.all([
        prisma.payment.aggregate({
          where: { tenantId, status: 'COMPLETED' },
          _sum: { amount: true },
        }),
        prisma.studentFee.aggregate({
          where: {
            tenantId,
            status: { in: ['PENDING', 'PARTIALLY_PAID', 'OVERDUE'] },
          },
          _sum: {
            amountDue: true,
            amountPaid: true,
          },
        }),
        prisma.student.count({ where: { tenantId, status: 'ACTIVE' } }),
      ]);

      const pendingAmount = (pendingFees._sum.amountDue || 0) - (pendingFees._sum.amountPaid || 0);

      return {
        totalRevenue: totalRevenue._sum.amount || 0,
        pendingAmount,
        totalStudents,
      };
    } catch (error) {
      throw new AppError('Failed to fetch financial summary', 500, error.message);
    }
  }
}

module.exports = new FinanceService();
