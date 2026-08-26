const express = require('express');
const router = express.Router();
const { updateProfile, uploadAvatar } = require('../../controllers/userController');
const { protect } = require('../../middleware/authMiddleware');
const upload = require('../../middleware/uploadMiddleware');
const validate = require('../../middleware/validateMiddleware');
const { updateProfileRules } = require('../../validators/userValidator');

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User Management & Profile APIs
 */

router.use(protect);

/**
 * @swagger
 * /users/profile:
 *   put:
 *     summary: Update profile information
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               currency:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.put('/profile', updateProfileRules, validate, updateProfile);

/**
 * @swagger
 * /users/avatar:
 *   post:
 *     summary: Upload profile avatar image
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Avatar uploaded
 */
router.post('/avatar', upload.single('avatar'), uploadAvatar);

module.exports = router;
