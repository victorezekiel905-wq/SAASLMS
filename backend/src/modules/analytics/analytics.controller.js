const analyticsService = require('./analytics.service');
const { successResponse } = require('../../utils/response');

class AnalyticsController {
  async getDashboardStats(req, res, next) {
    try {
      const { tenantId } = req.user;
      const stats = await analyticsService.getDashboardStats(tenantId);
      res.json(successResponse('Dashboard stats fetched successfully', stats));
    } catch (error) {
      next(error);
    }
  }

  async getStudentAnalytics(req, res, next) {
    try {
      const { tenantId } = req.user;
      const analytics = await analyticsService.getStudentAnalytics(tenantId);
      res.json(successResponse('Student analytics fetched successfully', analytics));
    } catch (error) {
      next(error);
    }
  }

  async getTeacherAnalytics(req, res, next) {
    try {
      const { tenantId } = req.user;
      const analytics = await analyticsService.getTeacherAnalytics(tenantId);
      res.json(successResponse('Teacher analytics fetched successfully', analytics));
    } catch (error) {
      next(error);
    }
  }

  async getAcademicPerformance(req, res, next) {
    try {
      const { tenantId } = req.user;
      const { termId } = req.query;
      const performance = await analyticsService.getAcademicPerformance(tenantId, termId);
      res.json(successResponse('Academic performance fetched successfully', performance));
    } catch (error) {
      next(error);
    }
  }

  async getAttendanceAnalytics(req, res, next) {
    try {
      const { tenantId } = req.user;
      const { startDate, endDate } = req.query;
      const analytics = await analyticsService.getAttendanceAnalytics(tenantId, startDate, endDate);
      res.json(successResponse('Attendance analytics fetched successfully', analytics));
    } catch (error) {
      next(error);
    }
  }

  async getFinanceAnalytics(req, res, next) {
    try {
      const { tenantId } = req.user;
      const analytics = await analyticsService.getFinanceAnalytics(tenantId);
      res.json(successResponse('Finance analytics fetched successfully', analytics));
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AnalyticsController();
