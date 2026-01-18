const academicService = require('./academic.service');
const { successResponse } = require('../../utils/response');
const { logAudit } = require('../../utils/auditLog');

class AcademicController {
  // Academic Year
  async createAcademicYear(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const academicYear = await academicService.createAcademicYear(tenantId, req.body);
      await logAudit(tenantId, userId, 'CREATE', 'AcademicYear', academicYear.id);
      res.status(201).json(successResponse('Academic year created successfully', academicYear));
    } catch (error) {
      next(error);
    }
  }

  async getAcademicYears(req, res, next) {
    try {
      const { tenantId } = req.user;
      const academicYears = await academicService.getAcademicYears(tenantId);
      res.json(successResponse('Academic years fetched successfully', academicYears));
    } catch (error) {
      next(error);
    }
  }

  async getCurrentAcademicYear(req, res, next) {
    try {
      const { tenantId } = req.user;
      const academicYear = await academicService.getCurrentAcademicYear(tenantId);
      res.json(successResponse('Current academic year fetched successfully', academicYear));
    } catch (error) {
      next(error);
    }
  }

  // Terms
  async createTerm(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const term = await academicService.createTerm(tenantId, req.body);
      await logAudit(tenantId, userId, 'CREATE', 'Term', term.id);
      res.status(201).json(successResponse('Term created successfully', term));
    } catch (error) {
      next(error);
    }
  }

  async getTerms(req, res, next) {
    try {
      const { tenantId } = req.user;
      const { academicYearId } = req.query;
      const terms = await academicService.getTerms(tenantId, academicYearId);
      res.json(successResponse('Terms fetched successfully', terms));
    } catch (error) {
      next(error);
    }
  }

  // Classes
  async createClass(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const classData = await academicService.createClass(tenantId, req.body);
      await logAudit(tenantId, userId, 'CREATE', 'Class', classData.id);
      res.status(201).json(successResponse('Class created successfully', classData));
    } catch (error) {
      next(error);
    }
  }

  async getClasses(req, res, next) {
    try {
      const { tenantId } = req.user;
      const options = {
        academicYearId: req.query.academicYearId,
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 50,
      };
      const result = await academicService.getClasses(tenantId, options);
      res.json(successResponse('Classes fetched successfully', result));
    } catch (error) {
      next(error);
    }
  }

  async getClassById(req, res, next) {
    try {
      const { tenantId } = req.user;
      const { id } = req.params;
      const classData = await academicService.getClassById(tenantId, id);
      res.json(successResponse('Class fetched successfully', classData));
    } catch (error) {
      next(error);
    }
  }

  // Subjects
  async createSubject(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const subject = await academicService.createSubject(tenantId, req.body);
      await logAudit(tenantId, userId, 'CREATE', 'Subject', subject.id);
      res.status(201).json(successResponse('Subject created successfully', subject));
    } catch (error) {
      next(error);
    }
  }

  async getSubjects(req, res, next) {
    try {
      const { tenantId } = req.user;
      const options = {
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 50,
        search: req.query.search || '',
      };
      const result = await academicService.getSubjects(tenantId, options);
      res.json(successResponse('Subjects fetched successfully', result));
    } catch (error) {
      next(error);
    }
  }

  // Class-Subject Assignment
  async assignSubjectToClass(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const assignment = await academicService.assignSubjectToClass(tenantId, req.body);
      await logAudit(tenantId, userId, 'ASSIGN', 'ClassSubject', assignment.id);
      res.status(201).json(successResponse('Subject assigned to class successfully', assignment));
    } catch (error) {
      next(error);
    }
  }

  // Timetable
  async createTimetable(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const timetable = await academicService.createTimetable(tenantId, req.body);
      await logAudit(tenantId, userId, 'CREATE', 'Timetable', timetable.id);
      res.status(201).json(successResponse('Timetable entry created successfully', timetable));
    } catch (error) {
      next(error);
    }
  }

  async getTimetable(req, res, next) {
    try {
      const { tenantId } = req.user;
      const { classId } = req.params;
      const timetable = await academicService.getTimetable(tenantId, classId);
      res.json(successResponse('Timetable fetched successfully', timetable));
    } catch (error) {
      next(error);
    }
  }

  async deleteTimetableEntry(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const { id } = req.params;
      const result = await academicService.deleteTimetableEntry(tenantId, id);
      await logAudit(tenantId, userId, 'DELETE', 'Timetable', id);
      res.json(successResponse(result.message));
    } catch (error) {
      next(error);
    }
  }

  // Attendance
  async markAttendance(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const attendance = await academicService.markAttendance(tenantId, req.body);
      await logAudit(tenantId, userId, 'MARK_ATTENDANCE', 'Attendance', attendance.id);
      res.status(201).json(successResponse('Attendance marked successfully', attendance));
    } catch (error) {
      next(error);
    }
  }

  async getAttendance(req, res, next) {
    try {
      const { tenantId } = req.user;
      const options = {
        classId: req.query.classId,
        date: req.query.date,
        startDate: req.query.startDate,
        endDate: req.query.endDate,
      };
      const attendance = await academicService.getAttendance(tenantId, options);
      res.json(successResponse('Attendance fetched successfully', attendance));
    } catch (error) {
      next(error);
    }
  }

  async getStudentAttendanceStats(req, res, next) {
    try {
      const { tenantId } = req.user;
      const { studentId } = req.params;
      const { termId } = req.query;
      const stats = await academicService.getStudentAttendanceStats(tenantId, studentId, termId);
      res.json(successResponse('Attendance stats fetched successfully', stats));
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AcademicController();
