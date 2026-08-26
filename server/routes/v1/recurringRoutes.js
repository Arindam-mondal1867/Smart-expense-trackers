const express = require('express');
const router = express.Router();
const {
  getRecurringExpenses,
  createRecurringExpense,
  toggleRecurringStatus,
  deleteRecurringExpense,
} = require('../../controllers/recurringController');
const { protect } = require('../../middleware/authMiddleware');
const validate = require('../../middleware/validateMiddleware');
const { recurringRules } = require('../../validators/recurringValidator');

/**
 * @swagger
 * tags:
 *   name: Recurring Expenses
 *   description: Recurring Expenses & Subscriptions APIs
 */

router.use(protect);

/**
 * @swagger
 * /recurring:
 *   get:
 *     summary: Fetch user recurring expenses
 *     tags: [Recurring Expenses]
 *     security:
 *       - bearerAuth: []
 *   post:
 *     summary: Create recurring expense subscription
 *     tags: [Recurring Expenses]
 *     security:
 *       - bearerAuth: []
 */
router.route('/')
  .get(getRecurringExpenses)
  .post(recurringRules, validate, createRecurringExpense);

/**
 * @swagger
 * /recurring/{id}/status:
 *   patch:
 *     summary: Toggle recurring expense status
 *     tags: [Recurring Expenses]
 *     security:
 *       - bearerAuth: []
 */
router.patch('/:id/status', toggleRecurringStatus);

/**
 * @swagger
 * /recurring/{id}:
 *   delete:
 *     summary: Delete recurring expense item
 *     tags: [Recurring Expenses]
 *     security:
 *       - bearerAuth: []
 */
router.delete('/:id', deleteRecurringExpense);

module.exports = router;
