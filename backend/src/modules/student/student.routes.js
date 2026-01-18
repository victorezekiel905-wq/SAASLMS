const express = require('express');
const router = express.Router();
const studentController = require('./student.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const tenantIsolation = require('../../middleware/tenantIsolation');

router.post('/', authenticate, authorize('SCHOOL_ADMIN', 'TEACHER'), tenantIsolation, studentController.createStudent);
router.get('/', authenticate, authorize('SCHOOL_ADMIN', 'TEACHER'), tenantIsolation, studentController.getAllStudents);
router.get('/:id', authenticate, tenantIsolation, studentController.getStudentById);
router.put('/:id', authenticate, authorize('SCHOOL_ADMIN', 'TEACHER'), tenantIsolation, studentController.updateStudent);
router.delete('/:id', authenticate, authorize('SCHOOL_ADMIN'), tenantIsolation, studentController.deleteStudent);

module.exports = router;
