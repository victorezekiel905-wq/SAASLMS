const financeService = require('./finance.service');
const { successResponse } = require('../../utils/response');
const { logAudit } = require('../../utils/auditLog');

class FinanceController {
  async createFee(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const fee = await financeService.createFee(tenantId, req.body);
      await logAudit(tenantId, userId, 'CREATE', 'Fee', fee.id);
      res.status(201).json(successResponse('Fee created successfully', fee));
    } catch (error) {
      next(error);
    }
  }

  async getFees(req, res, next) {
    try {
      const { tenantId } = req.user;
      const options = {
        isActive: req.query.isActive === 'true',
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 50,
      };
      const result = await financeService.getFees(tenantId, options);
      res.json(successResponse('Fees fetched successfully', result));
    } catch (error) {
      next(error);
    }
  }

  async assignFeeToStudent(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const assignment = await financeService.assignFeeToStudent(tenantId, req.body);
      await logAudit(tenantId, userId, 'ASSIGN_FEE', 'StudentFee', assignment.id);
      res.status(201).json(successResponse('Fee assigned successfully', assignment));
    } catch (error) {
      next(error);
    }
  }

  async getStudentFees(req, res, next) {
    try {
      const { tenantId } = req.user;
      const { studentId } = req.params;
      const fees = await financeService.getStudentFees(tenantId, studentId);
      res.json(successResponse('Student fees fetched successfully', fees));
    } catch (error) {
      next(error);
    }
  }

  async createPayment(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const payment = await financeService.createPayment(tenantId, req.body);
      await logAudit(tenantId, userId, 'CREATE', 'Payment', payment.id);
      res.status(201).json(successResponse('Payment created successfully', payment));
    } catch (error) {
      next(error);
    }
  }

  async getPayments(req, res, next) {
    try {
      const { tenantId } = req.user;
      const options = {
        studentId: req.query.studentId,
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 20,
      };
      const result = await financeService.getPayments(tenantId, options);
      res.json(successResponse('Payments fetched successfully', result));
    } catch (error) {
      next(error);
    }
  }

  async getFinancialSummary(req, res, next) {
    try {
      const { tenantId } = req.user;
      const summary = await financeService.getFinancialSummary(tenantId);
      res.json(successResponse('Financial summary fetched successfully', summary));
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new FinanceController();
