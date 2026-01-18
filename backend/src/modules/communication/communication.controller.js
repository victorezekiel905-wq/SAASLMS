const communicationService = require('./communication.service');
const { successResponse } = require('../../utils/response');
const { logAudit } = require('../../utils/auditLog');

class CommunicationController {
  async createAnnouncement(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const announcement = await communicationService.createAnnouncement(tenantId, req.body);
      await logAudit(tenantId, userId, 'CREATE', 'Announcement', announcement.id);
      res.status(201).json(successResponse('Announcement created successfully', announcement));
    } catch (error) {
      next(error);
    }
  }

  async getAnnouncements(req, res, next) {
    try {
      const { tenantId } = req.user;
      const options = {
        target: req.query.target,
        isPublished: req.query.isPublished === 'true',
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 20,
      };
      const result = await communicationService.getAnnouncements(tenantId, options);
      res.json(successResponse('Announcements fetched successfully', result));
    } catch (error) {
      next(error);
    }
  }

  async getAnnouncementById(req, res, next) {
    try {
      const { tenantId } = req.user;
      const { id } = req.params;
      const announcement = await communicationService.getAnnouncementById(tenantId, id);
      res.json(successResponse('Announcement fetched successfully', announcement));
    } catch (error) {
      next(error);
    }
  }

  async updateAnnouncement(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const { id } = req.params;
      const announcement = await communicationService.updateAnnouncement(tenantId, id, req.body);
      await logAudit(tenantId, userId, 'UPDATE', 'Announcement', id);
      res.json(successResponse('Announcement updated successfully', announcement));
    } catch (error) {
      next(error);
    }
  }

  async deleteAnnouncement(req, res, next) {
    try {
      const { tenantId, userId } = req.user;
      const { id } = req.params;
      const result = await communicationService.deleteAnnouncement(tenantId, id);
      await logAudit(tenantId, userId, 'DELETE', 'Announcement', id);
      res.json(successResponse(result.message));
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new CommunicationController();
