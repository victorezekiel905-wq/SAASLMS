const express = require('express');
const router = express.Router();
const financeController = require('./finance.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const tenantIsolation = require('../../middleware/tenantIsolation');

router.use(authenticate);
router.use(tenantIsolation);

router.post('/fees', authorize(['SCHOOL_ADMIN']), financeController.createFee);
router.get('/fees', authorize(['SCHOOL_ADMIN']), financeController.getFees);
router.post('/fees/assign', authorize(['SCHOOL_ADMIN']), financeController.assignFeeToStudent);
router.get('/fees/student/:studentId', authorize(['SCHOOL_ADMIN', 'STUDENT']), financeController.getStudentFees);

router.post('/payments', authorize(['SCHOOL_ADMIN']), financeController.createPayment);
router.get('/payments', authorize(['SCHOOL_ADMIN']), financeController.getPayments);

router.get('/summary', authorize(['SCHOOL_ADMIN']), financeController.getFinancialSummary);

module.exports = router;
