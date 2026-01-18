const { PrismaClient } = require('@prisma/client');
const AppError = require('../../utils/AppError');

const prisma = new PrismaClient();

class CommunicationService {
  async createAnnouncement(tenantId, data) {
    try {
      return await prisma.announcement.create({
        data: {
          tenantId,
          title: data.title,
          content: data.content,
          target: data.target || 'ALL',
          targetId: data.targetId || null,
          isPublished: data.isPublished || false,
          publishedAt: data.isPublished ? new Date() : null,
        },
      });
    } catch (error) {
      throw new AppError('Failed to create announcement', 500, error.message);
    }
  }

  async getAnnouncements(tenantId, options = {}) {
    try {
      const { target, isPublished, page = 1, limit = 20 } = options;
      const skip = (page - 1) * limit;
      const where = { tenantId };
      if (target) where.target = target;
      if (isPublished !== undefined) where.isPublished = isPublished;

      const [announcements, total] = await Promise.all([
        prisma.announcement.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.announcement.count({ where }),
      ]);

      return {
        data: announcements,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      };
    } catch (error) {
      throw new AppError('Failed to fetch announcements', 500, error.message);
    }
  }

  async getAnnouncementById(tenantId, announcementId) {
    try {
      const announcement = await prisma.announcement.findFirst({
        where: { id: announcementId, tenantId },
      });

      if (!announcement) {
        throw new AppError('Announcement not found', 404);
      }

      return announcement;
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to fetch announcement', 500, error.message);
    }
  }

  async updateAnnouncement(tenantId, announcementId, data) {
    try {
      const announcement = await prisma.announcement.findFirst({
        where: { id: announcementId, tenantId },
      });

      if (!announcement) {
        throw new AppError('Announcement not found', 404);
      }

      const updateData = {};
      if (data.title) updateData.title = data.title;
      if (data.content) updateData.content = data.content;
      if (data.target) updateData.target = data.target;
      if (data.targetId !== undefined) updateData.targetId = data.targetId;
      if (data.isPublished !== undefined) {
        updateData.isPublished = data.isPublished;
        if (data.isPublished && !announcement.publishedAt) {
          updateData.publishedAt = new Date();
        }
      }

      return await prisma.announcement.update({
        where: { id: announcementId },
        data: updateData,
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to update announcement', 500, error.message);
    }
  }

  async deleteAnnouncement(tenantId, announcementId) {
    try {
      const announcement = await prisma.announcement.findFirst({
        where: { id: announcementId, tenantId },
      });

      if (!announcement) {
        throw new AppError('Announcement not found', 404);
      }

      await prisma.announcement.delete({
        where: { id: announcementId },
      });

      return { message: 'Announcement deleted successfully' };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to delete announcement', 500, error.message);
    }
  }
}

module.exports = new CommunicationService();
