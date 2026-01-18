const express = require('express');
const router = express.Router();
const communicationController = require('./communication.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const tenantIsolation = require('../../middleware/tenantIsolation');

router.use(authenticate);
router.use(tenantIsolation);

router.post('/announcements', authorize(['SCHOOL_ADMIN']), communicationController.createAnnouncement);
router.get('/announcements', authorize(['SCHOOL_ADMIN', 'TEACHER', 'STUDENT']), communicationController.getAnnouncements);
router.get('/announcements/:id', authorize(['SCHOOL_ADMIN', 'TEACHER', 'STUDENT']), communicationController.getAnnouncementById);
router.put('/announcements/:id', authorize(['SCHOOL_ADMIN']), communicationController.updateAnnouncement);
router.delete('/announcements/:id', authorize(['SCHOOL_ADMIN']), communicationController.deleteAnnouncement);

module.exports = router;
