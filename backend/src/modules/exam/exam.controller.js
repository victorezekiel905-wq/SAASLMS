const examService = require('./exam.service');
const { successResponse } = require('../../utils/response');
const { logAudit } = require('../../utils/auditLog');

class ExamController {
  async createExam(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const exam = await examService.createExam(tenantId, req.body);
      await logAudit(tenantId, userId, 'CREATE', 'Exam', exam.id);
      res.status(201).json(successResponse('Exam created successfully', exam));
    } catch (error) {
      next(error);
    }
  }

  async getExams(req, res, next) {
    try {
      const { tenantId } = req.user;
      const options = {
        termId: req.query.termId,
        classSubjectId: req.query.classSubjectId,
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 20,
      };
      const result = await examService.getExams(tenantId, options);
      res.json(successResponse('Exams fetched successfully', result));
    } catch (error) {
      next(error);
    }
  }

  async getExamById(req, res, next) {
    try {
      const { tenantId } = req.user;
      const { id } = req.params;
      const exam = await examService.getExamById(tenantId, id);
      res.json(successResponse('Exam fetched successfully', exam));
    } catch (error) {
      next(error);
    }
  }

  async recordExamResult(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const result = await examService.recordExamResult(tenantId, req.body);
      await logAudit(tenantId, userId, 'RECORD_RESULT', 'ExamResult', result.id);
      res.status(201).json(successResponse('Exam result recorded successfully', result));
    } catch (error) {
      next(error);
    }
  }

  async getStudentResults(req, res, next) {
    try {
      const { tenantId } = req.user;
      const { studentId } = req.params;
      const { termId } = req.query;
      const results = await examService.getStudentResults(tenantId, studentId, termId);
      res.json(successResponse('Student results fetched successfully', results));
    } catch (error) {
      next(error);
    }
  }

  async getExamStatistics(req, res, next) {
    try {
      const { tenantId } = req.user;
      const { id } = req.params;
      const stats = await examService.getExamStatistics(tenantId, id);
      res.json(successResponse('Exam statistics fetched successfully', stats));
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ExamController();
