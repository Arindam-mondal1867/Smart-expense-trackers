const express = require('express');
const router = express.Router();
const { getBudget, setBudget } = require('../../controllers/budgetController');
const { protect } = require('../../middleware/authMiddleware');
const validate = require('../../middleware/validateMiddleware');
const { budgetRules } = require('../../validators/budgetValidator');

/**
 * @swagger
 * tags:
 *   name: Budgets
 *   description: Monthly Budgeting APIs
 */

router.use(protect);

/**
 * @swagger
 * /budgets:
 *   get:
 *     summary: Fetch user budget for month and year
 *     tags: [Budgets]
 *     security:
 *       - bearerAuth: []
 *   post:
 *     summary: Set or update monthly budget
 *     tags: [Budgets]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', getBudget);
router.post('/', budgetRules, validate, setBudget);

module.exports = router;
