const express = require('express');
const router = express.Router();
const teacherController = require('./teacher.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const tenantIsolation = require('../../middleware/tenantIsolation');
const validate = require('../../middleware/validate');
const { body } = require('express-validator');

// Apply authentication and tenant isolation to all routes
router.use(authenticate);
router.use(tenantIsolation);

// Validation rules
const createTeacherValidation = [
  body('employeeNumber').notEmpty().withMessage('Employee number is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
];

const updateTeacherValidation = [
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('firstName').optional().notEmpty().withMessage('First name cannot be empty'),
  body('lastName').optional().notEmpty().withMessage('Last name cannot be empty'),
];

const assignSubjectValidation = [
  body('classSubjectId').notEmpty().withMessage('Class-Subject ID is required'),
];

// Routes - FIXED: validation chains are spread, validate is used separately
router.post(
  '/',
  authorize(['SCHOOL_ADMIN']),
  ...createTeacherValidation,
  validate,
  teacherController.createTeacher
);

router.get(
  '/',
  authorize(['SCHOOL_ADMIN', 'TEACHER']),
  teacherController.getTeachers
);

router.get(
  '/:id',
  authorize(['SCHOOL_ADMIN', 'TEACHER']),
  teacherController.getTeacherById
);

router.put(
  '/:id',
  authorize(['SCHOOL_ADMIN']),
  ...updateTeacherValidation,
  validate,
  teacherController.updateTeacher
);

router.delete(
  '/:id',
  authorize(['SCHOOL_ADMIN']),
  teacherController.deleteTeacher
);

router.post(
  '/:id/assign-subject',
  authorize(['SCHOOL_ADMIN']),
  ...assignSubjectValidation,
  validate,
  teacherController.assignSubject
);

router.get(
  '/:id/stats',
  authorize(['SCHOOL_ADMIN', 'TEACHER']),
  teacherController.getTeacherStats
);

module.exports = router;
