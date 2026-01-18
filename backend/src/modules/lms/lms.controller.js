const lmsService = require('./lms.service');
const { successResponse } = require('../../utils/response');
const { logAudit } = require('../../utils/auditLog');

class LMSController {
  // Courses
  async createCourse(req, res, next) {
    try {
      const { tenantId, userId, role, teacherId } = req.user;
      
      // If user is teacher, use their teacherId, else use provided teacherId
      const actualTeacherId = role === 'TEACHER' ? teacherId : req.body.teacherId;
      
      if (!actualTeacherId) {
        return res.status(400).json({ error: 'Teacher ID is required' });
      }

      const course = await lmsService.createCourse(tenantId, actualTeacherId, req.body);
      await logAudit(tenantId, userId, 'CREATE', 'Course', course.id);
      res.status(201).json(successResponse('Course created successfully', course));
    } catch (error) {
      next(error);
    }
  }

  async getCourses(req, res, next) {
    try {
      const { tenantId } = req.user;
      const options = {
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 20,
        subjectId: req.query.subjectId,
        teacherId: req.query.teacherId,
        isPublished: req.query.isPublished === 'true' ? true : req.query.isPublished === 'false' ? false : null,
        search: req.query.search || '',
      };
      const result = await lmsService.getCourses(tenantId, options);
      res.json(successResponse('Courses fetched successfully', result));
    } catch (error) {
      next(error);
    }
  }

  async getCourseById(req, res, next) {
    try {
      const { tenantId } = req.user;
      const { id } = req.params;
      const course = await lmsService.getCourseById(tenantId, id);
      res.json(successResponse('Course fetched successfully', course));
    } catch (error) {
      next(error);
    }
  }

  async updateCourse(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const { id } = req.params;
      const course = await lmsService.updateCourse(tenantId, id, req.body);
      await logAudit(tenantId, userId, 'UPDATE', 'Course', id);
      res.json(successResponse('Course updated successfully', course));
    } catch (error) {
      next(error);
    }
  }

  async deleteCourse(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const { id } = req.params;
      const result = await lmsService.deleteCourse(tenantId, id);
      await logAudit(tenantId, userId, 'DELETE', 'Course', id);
      res.json(successResponse(result.message));
    } catch (error) {
      next(error);
    }
  }

  // Lessons
  async createLesson(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const lesson = await lmsService.createLesson(tenantId, req.body);
      await logAudit(tenantId, userId, 'CREATE', 'Lesson', lesson.id);
      res.status(201).json(successResponse('Lesson created successfully', lesson));
    } catch (error) {
      next(error);
    }
  }

  async getLessons(req, res, next) {
    try {
      const { tenantId } = req.user;
      const { courseId } = req.params;
      const lessons = await lmsService.getLessons(tenantId, courseId);
      res.json(successResponse('Lessons fetched successfully', lessons));
    } catch (error) {
      next(error);
    }
  }

  async updateLesson(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const { id } = req.params;
      const lesson = await lmsService.updateLesson(tenantId, id, req.body);
      await logAudit(tenantId, userId, 'UPDATE', 'Lesson', id);
      res.json(successResponse('Lesson updated successfully', lesson));
    } catch (error) {
      next(error);
    }
  }

  // Assignments
  async createAssignment(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const assignment = await lmsService.createAssignment(tenantId, req.body);
      await logAudit(tenantId, userId, 'CREATE', 'Assignment', assignment.id);
      res.status(201).json(successResponse('Assignment created successfully', assignment));
    } catch (error) {
      next(error);
    }
  }

  async getAssignments(req, res, next) {
    try {
      const { tenantId } = req.user;
      const options = {
        courseId: req.query.courseId,
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 20,
      };
      const result = await lmsService.getAssignments(tenantId, options);
      res.json(successResponse('Assignments fetched successfully', result));
    } catch (error) {
      next(error);
    }
  }

  async getAssignmentById(req, res, next) {
    try {
      const { tenantId } = req.user;
      const { id } = req.params;
      const assignment = await lmsService.getAssignmentById(tenantId, id);
      res.json(successResponse('Assignment fetched successfully', assignment));
    } catch (error) {
      next(error);
    }
  }

  // Submissions
  async submitAssignment(req, res, next) {
    try {
      const { tenantId, userId, studentId } = req.user;
      const submission = await lmsService.submitAssignment(tenantId, studentId, req.body);
      await logAudit(tenantId, userId, 'SUBMIT', 'AssignmentSubmission', submission.id);
      res.status(201).json(successResponse('Assignment submitted successfully', submission));
    } catch (error) {
      next(error);
    }
  }

  async gradeSubmission(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const { id } = req.params;
      const submission = await lmsService.gradeSubmission(tenantId, id, req.body);
      await logAudit(tenantId, userId, 'GRADE', 'AssignmentSubmission', id);
      res.json(successResponse('Submission graded successfully', submission));
    } catch (error) {
      next(error);
    }
  }

  async getStudentSubmissions(req, res, next) {
    try {
      const { tenantId, studentId } = req.user;
      const submissions = await lmsService.getStudentSubmissions(tenantId, studentId);
      res.json(successResponse('Submissions fetched successfully', submissions));
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new LMSController();
