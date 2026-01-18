const express = require('express');
const router = express.Router();
const tenantController = require('./tenant.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');

/**
 * @route   POST /api/v1/tenants
 * @desc    Create a new tenant (school)
 * @access  Super Admin only
 */
router.post(
  '/',
  authenticate,
  authorize('SUPER_ADMIN'),
  tenantController.createTenant
);

/**
 * @route   GET /api/v1/tenants
 * @desc    Get all tenants
 * @access  Super Admin only
 */
router.get(
  '/',
  authenticate,
  authorize('SUPER_ADMIN'),
  tenantController.getAllTenants
);

/**
 * @route   GET /api/v1/tenants/:id
 * @desc    Get tenant by ID
 * @access  Super Admin, School Admin
 */
router.get(
  '/:id',
  authenticate,
  authorize('SUPER_ADMIN', 'SCHOOL_ADMIN'),
  tenantController.getTenantById
);

/**
 * @route   PUT /api/v1/tenants/:id
 * @desc    Update tenant
 * @access  Super Admin, School Admin
 */
router.put(
  '/:id',
  authenticate,
  authorize('SUPER_ADMIN', 'SCHOOL_ADMIN'),
  tenantController.updateTenant
);

/**
 * @route   DELETE /api/v1/tenants/:id
 * @desc    Delete tenant
 * @access  Super Admin only
 */
router.delete(
  '/:id',
  authenticate,
  authorize('SUPER_ADMIN'),
  tenantController.deleteTenant
);

/**
 * @route   GET /api/v1/tenants/:id/stats
 * @desc    Get tenant statistics
 * @access  Super Admin, School Admin
 */
router.get(
  '/:id/stats',
  authenticate,
  authorize('SUPER_ADMIN', 'SCHOOL_ADMIN'),
  tenantController.getTenantStats
);

module.exports = router;
