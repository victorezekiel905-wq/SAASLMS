const express = require('express');
const router = express.Router();
const analyticsController = require('./analytics.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const tenantIsolation = require('../../middleware/tenantIsolation');

router.use(authenticate);
router.use(tenantIsolation);

router.get('/dashboard', authorize(['SCHOOL_ADMIN']), analyticsController.getDashboardStats);
router.get('/students', authorize(['SCHOOL_ADMIN']), analyticsController.getStudentAnalytics);
router.get('/teachers', authorize(['SCHOOL_ADMIN']), analyticsController.getTeacherAnalytics);
router.get('/academic-performance', authorize(['SCHOOL_ADMIN', 'TEACHER']), analyticsController.getAcademicPerformance);
router.get('/attendance', authorize(['SCHOOL_ADMIN', 'TEACHER']), analyticsController.getAttendanceAnalytics);
router.get('/finance', authorize(['SCHOOL_ADMIN']), analyticsController.getFinanceAnalytics);

module.exports = router;
