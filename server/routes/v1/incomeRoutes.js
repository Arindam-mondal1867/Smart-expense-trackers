const express = require('express');
const router = express.Router();
const {
  getIncomes,
  createIncome,
  updateIncome,
  deleteIncome,
} = require('../../controllers/incomeController');
const { protect } = require('../../middleware/authMiddleware');
const validate = require('../../middleware/validateMiddleware');
const { incomeRules } = require('../../validators/incomeValidator');

/**
 * @swagger
 * tags:
 *   name: Incomes
 *   description: Income Management APIs
 */

router.use(protect);

/**
 * @swagger
 * /incomes:
 *   get:
 *     summary: Fetch all incomes for user
 *     tags: [Incomes]
 *     security:
 *       - bearerAuth: []
 *   post:
 *     summary: Add new income entry
 *     tags: [Incomes]
 *     security:
 *       - bearerAuth: []
 */
router.route('/')
  .get(getIncomes)
  .post(incomeRules, validate, createIncome);

/**
 * @swagger
 * /incomes/{id}:
 *   put:
 *     summary: Update income entry
 *     tags: [Incomes]
 *     security:
 *       - bearerAuth: []
 *   delete:
 *     summary: Delete income entry
 *     tags: [Incomes]
 *     security:
 *       - bearerAuth: []
 */
router.route('/:id')
  .put(incomeRules, validate, updateIncome)
  .delete(deleteIncome);

module.exports = router;
