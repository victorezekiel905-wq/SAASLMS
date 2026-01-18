const express = require('express');
const router = express.Router();
const academicController = require('./academic.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const tenantIsolation = require('../../middleware/tenantIsolation');

router.use(authenticate);
router.use(tenantIsolation);

// Academic Years
router.post('/academic-years', authorize(['SCHOOL_ADMIN']), academicController.createAcademicYear);
router.get('/academic-years', authorize(['SCHOOL_ADMIN', 'TEACHER']), academicController.getAcademicYears);
router.get('/academic-years/current', authorize(['SCHOOL_ADMIN', 'TEACHER', 'STUDENT']), academicController.getCurrentAcademicYear);

// Terms
router.post('/terms', authorize(['SCHOOL_ADMIN']), academicController.createTerm);
router.get('/terms', authorize(['SCHOOL_ADMIN', 'TEACHER']), academicController.getTerms);

// Classes
router.post('/classes', authorize(['SCHOOL_ADMIN']), academicController.createClass);
router.get('/classes', authorize(['SCHOOL_ADMIN', 'TEACHER']), academicController.getClasses);
router.get('/classes/:id', authorize(['SCHOOL_ADMIN', 'TEACHER']), academicController.getClassById);

// Subjects
router.post('/subjects', authorize(['SCHOOL_ADMIN']), academicController.createSubject);
router.get('/subjects', authorize(['SCHOOL_ADMIN', 'TEACHER']), academicController.getSubjects);

// Class-Subject Assignment
router.post('/class-subjects', authorize(['SCHOOL_ADMIN']), academicController.assignSubjectToClass);

// Timetable
router.post('/timetable', authorize(['SCHOOL_ADMIN']), academicController.createTimetable);
router.get('/timetable/:classId', authorize(['SCHOOL_ADMIN', 'TEACHER', 'STUDENT']), academicController.getTimetable);
router.delete('/timetable/:id', authorize(['SCHOOL_ADMIN']), academicController.deleteTimetableEntry);

// Attendance
router.post('/attendance', authorize(['SCHOOL_ADMIN', 'TEACHER']), academicController.markAttendance);
router.get('/attendance', authorize(['SCHOOL_ADMIN', 'TEACHER']), academicController.getAttendance);
router.get('/attendance/student/:studentId/stats', authorize(['SCHOOL_ADMIN', 'TEACHER', 'STUDENT']), academicController.getStudentAttendanceStats);

module.exports = router;
