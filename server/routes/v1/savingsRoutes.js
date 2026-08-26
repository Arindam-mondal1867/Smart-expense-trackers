const express = require('express');
const router = express.Router();
const {
  getSavingsGoals,
  createSavingsGoal,
  updateSavingsProgress,
  deleteSavingsGoal,
} = require('../../controllers/savingsController');
const { protect } = require('../../middleware/authMiddleware');
const validate = require('../../middleware/validateMiddleware');
const { savingsGoalRules } = require('../../validators/savingsValidator');

/**
 * @swagger
 * tags:
 *   name: Savings Goals
 *   description: Financial Savings Goals APIs
 */

router.use(protect);

/**
 * @swagger
 * /savings:
 *   get:
 *     summary: Get user savings goals
 *     tags: [Savings Goals]
 *     security:
 *       - bearerAuth: []
 *   post:
 *     summary: Create new savings goal
 *     tags: [Savings Goals]
 *     security:
 *       - bearerAuth: []
 */
router.route('/')
  .get(getSavingsGoals)
  .post(savingsGoalRules, validate, createSavingsGoal);

/**
 * @swagger
 * /savings/{id}/progress:
 *   patch:
 *     summary: Add deposit to savings goal
 *     tags: [Savings Goals]
 *     security:
 *       - bearerAuth: []
 */
router.patch('/:id/progress', updateSavingsProgress);

/**
 * @swagger
 * /savings/{id}:
 *   delete:
 *     summary: Delete savings goal
 *     tags: [Savings Goals]
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:id', deleteSavingsGoal);

module.exports = router;
