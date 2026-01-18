const studentService = require('./student.service');
const { successResponse, paginatedResponse } = require('../../utils/response');
const config = require('../../config');

class StudentController {
  async createStudent(req, res, next) {
    try {
      const student = await studentService.createStudent(req.body, req.tenantId);
      successResponse(res, 201, 'Student created successfully', student);
    } catch (error) {
      next(error);
    }
  }

  async getAllStudents(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = Math.min(parseInt(req.query.pageSize) || config.DEFAULT_PAGE_SIZE, config.MAX_PAGE_SIZE);
      const filters = { classId: req.query.classId, status: req.query.status, search: req.query.search };
      const { students, total } = await studentService.getAllStudents(req.tenantId, filters, page, pageSize);
      paginatedResponse(res, 200, 'Students retrieved successfully', students, { page, pageSize, totalItems: total });
    } catch (error) {
      next(error);
    }
  }

  async getStudentById(req, res, next) {
    try {
      const student = await studentService.getStudentById(req.params.id, req.tenantId);
      successResponse(res, 200, 'Student retrieved successfully', student);
    } catch (error) {
      next(error);
    }
  }

  async updateStudent(req, res, next) {
    try {
      const student = await studentService.updateStudent(req.params.id, req.tenantId, req.body);
      successResponse(res, 200, 'Student updated successfully', student);
    } catch (error) {
      next(error);
    }
  }

  async deleteStudent(req, res, next) {
    try {
      await studentService.deleteStudent(req.params.id, req.tenantId);
      successResponse(res, 200, 'Student deleted successfully');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new StudentController();
