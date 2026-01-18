const express = require('express');
const router = express.Router();
const lmsController = require('./lms.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const tenantIsolation = require('../../middleware/tenantIsolation');

router.use(authenticate);
router.use(tenantIsolation);

// Courses
router.post('/courses', authorize(['SCHOOL_ADMIN', 'TEACHER']), lmsController.createCourse);
router.get('/courses', authorize(['SCHOOL_ADMIN', 'TEACHER', 'STUDENT']), lmsController.getCourses);
router.get('/courses/:id', authorize(['SCHOOL_ADMIN', 'TEACHER', 'STUDENT']), lmsController.getCourseById);
router.put('/courses/:id', authorize(['SCHOOL_ADMIN', 'TEACHER']), lmsController.updateCourse);
router.delete('/courses/:id', authorize(['SCHOOL_ADMIN', 'TEACHER']), lmsController.deleteCourse);

// Lessons
router.post('/lessons', authorize(['SCHOOL_ADMIN', 'TEACHER']), lmsController.createLesson);
router.get('/courses/:courseId/lessons', authorize(['SCHOOL_ADMIN', 'TEACHER', 'STUDENT']), lmsController.getLessons);
router.put('/lessons/:id', authorize(['SCHOOL_ADMIN', 'TEACHER']), lmsController.updateLesson);

// Assignments
router.post('/assignments', authorize(['SCHOOL_ADMIN', 'TEACHER']), lmsController.createAssignment);
router.get('/assignments', authorize(['SCHOOL_ADMIN', 'TEACHER', 'STUDENT']), lmsController.getAssignments);
router.get('/assignments/:id', authorize(['SCHOOL_ADMIN', 'TEACHER', 'STUDENT']), lmsController.getAssignmentById);

// Submissions
router.post('/submissions', authorize(['STUDENT']), lmsController.submitAssignment);
router.put('/submissions/:id/grade', authorize(['SCHOOL_ADMIN', 'TEACHER']), lmsController.gradeSubmission);
router.get('/submissions/my', authorize(['STUDENT']), lmsController.getStudentSubmissions);

module.exports = router;
