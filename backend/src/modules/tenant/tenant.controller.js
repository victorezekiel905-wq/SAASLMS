const tenantService = require('./tenant.service');
const { successResponse, paginatedResponse } = require('../../utils/response');
const config = require('../../config');

class TenantController {
  async createTenant(req, res, next) {
    try {
      const tenant = await tenantService.createTenant(req.body);
      successResponse(res, 201, 'School created successfully', tenant);
    } catch (error) {
      next(error);
    }
  }

  async getAllTenants(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const pageSize = Math.min(
        parseInt(req.query.pageSize) || config.DEFAULT_PAGE_SIZE,
        config.MAX_PAGE_SIZE
      );

      const filters = {
        isActive: req.query.isActive,
        subscriptionPlan: req.query.subscriptionPlan,
        subscriptionStatus: req.query.subscriptionStatus,
        search: req.query.search,
      };

      const { tenants, total } = await tenantService.getAllTenants(filters, page, pageSize);

      paginatedResponse(
        res,
        200,
        'Schools retrieved successfully',
        tenants,
        { page, pageSize, totalItems: total }
      );
    } catch (error) {
      next(error);
    }
  }

  async getTenantById(req, res, next) {
    try {
      const tenant = await tenantService.getTenantById(req.params.id);
      successResponse(res, 200, 'School retrieved successfully', tenant);
    } catch (error) {
      next(error);
    }
  }

  async updateTenant(req, res, next) {
    try {
      const tenant = await tenantService.updateTenant(req.params.id, req.body);
      successResponse(res, 200, 'School updated successfully', tenant);
    } catch (error) {
      next(error);
    }
  }

  async deleteTenant(req, res, next) {
    try {
      await tenantService.deleteTenant(req.params.id);
      successResponse(res, 200, 'School deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  async getTenantStats(req, res, next) {
    try {
      const stats = await tenantService.getTenantStats(req.params.id);
      successResponse(res, 200, 'Statistics retrieved successfully', stats);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TenantController();
