const teacherService = require('./teacher.service');
const { successResponse } = require('../../utils/response');
const { logAudit } = require('../../utils/auditLog');

class TeacherController {
  async createTeacher(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const teacher = await teacherService.createTeacher(tenantId, req.body);

      await logAudit(tenantId, userId, 'CREATE', 'Teacher', teacher.id, {
        new: teacher,
      });

      res.status(201).json(
        successResponse('Teacher created successfully', teacher)
      );
    } catch (error) {
      next(error);
    }
  }

  async getTeachers(req, res, next) {
    try {
      const { tenantId } = req.user;
      const options = {
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 20,
        search: req.query.search || '',
        status: req.query.status || null,
        sortBy: req.query.sortBy || 'createdAt',
        sortOrder: req.query.sortOrder || 'desc',
      };

      const result = await teacherService.getTeachers(tenantId, options);

      res.json(successResponse('Teachers fetched successfully', result));
    } catch (error) {
      next(error);
    }
  }

  async getTeacherById(req, res, next) {
    try {
      const { tenantId } = req.user;
      const { id } = req.params;

      const teacher = await teacherService.getTeacherById(tenantId, id);

      res.json(successResponse('Teacher fetched successfully', teacher));
    } catch (error) {
      next(error);
    }
  }

  async updateTeacher(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const { id } = req.params;

      const teacher = await teacherService.updateTeacher(tenantId, id, req.body);

      await logAudit(tenantId, userId, 'UPDATE', 'Teacher', id, {
        updated: req.body,
      });

      res.json(successResponse('Teacher updated successfully', teacher));
    } catch (error) {
      next(error);
    }
  }

  async deleteTeacher(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const { id } = req.params;

      const result = await teacherService.deleteTeacher(tenantId, id);

      await logAudit(tenantId, userId, 'DELETE', 'Teacher', id);

      res.json(successResponse(result.message));
    } catch (error) {
      next(error);
    }
  }

  async assignSubject(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const { id } = req.params;
      const { classSubjectId } = req.body;

      const result = await teacherService.assignSubject(tenantId, id, classSubjectId);

      await logAudit(tenantId, userId, 'ASSIGN_SUBJECT', 'Teacher', id, {
        classSubjectId,
      });

      res.json(successResponse('Subject assigned successfully', result));
    } catch (error) {
      next(error);
    }
  }

  async getTeacherStats(req, res, next) {
    try {
      const { tenantId } = req.user;
      const { id } = req.params;

      const stats = await teacherService.getTeacherStats(tenantId, id);

      res.json(successResponse('Teacher stats fetched successfully', stats));
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TeacherController();
