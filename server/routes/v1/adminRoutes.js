const express = require('express');
const router = express.Router();
const { getGlobalStats, getAllUsers } = require('../../controllers/adminController');
const { protect } = require('../../middleware/authMiddleware');
const { authorize } = require('../../middleware/rbacMiddleware');

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Platform Administration & Analytics APIs (Admin Role Required)
 */

router.use(protect);
router.use(authorize('admin'));

/**
 * @swagger
 * /admin/stats:
 *   get:
 *     summary: Fetch system-wide platform statistics
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.get('/stats', getGlobalStats);

/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: Fetch all registered users in system
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 */
router.get('/users', getAllUsers);

module.exports = router;
