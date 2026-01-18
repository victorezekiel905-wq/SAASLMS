const express = require('express');
const router = express.Router();
const examController = require('./exam.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const tenantIsolation = require('../../middleware/tenantIsolation');

router.use(authenticate);
router.use(tenantIsolation);

router.post('/exams', authorize(['SCHOOL_ADMIN', 'TEACHER']), examController.createExam);
router.get('/exams', authorize(['SCHOOL_ADMIN', 'TEACHER']), examController.getExams);
router.get('/exams/:id', authorize(['SCHOOL_ADMIN', 'TEACHER', 'STUDENT']), examController.getExamById);
router.get('/exams/:id/statistics', authorize(['SCHOOL_ADMIN', 'TEACHER']), examController.getExamStatistics);

router.post('/results', authorize(['SCHOOL_ADMIN', 'TEACHER']), examController.recordExamResult);
router.get('/results/student/:studentId', authorize(['SCHOOL_ADMIN', 'TEACHER', 'STUDENT']), examController.getStudentResults);

module.exports = router;
