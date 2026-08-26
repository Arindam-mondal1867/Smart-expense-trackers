const express = require('express');
const router = express.Router();
const { getNotifications, markAsRead } = require('../../controllers/notificationController');
const { protect } = require('../../middleware/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: System Notifications APIs
 */

router.use(protect);

/**
 * @swagger
 * /notifications:
 *   get:
 *     summary: Fetch user notifications
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', getNotifications);

/**
 * @swagger
 * /notifications/read:
 *   put:
 *     summary: Mark notifications as read
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 */
router.put('/read', markAsRead);

module.exports = router;
