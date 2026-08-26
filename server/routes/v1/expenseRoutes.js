const express = require('express');
const router = express.Router();
const {
  getExpenses,
  createExpense,
  getExpenseById,
  updateExpense,
  deleteExpense,
  autoCategorize,
  scanReceipt,
} = require('../../controllers/expenseController');
const { protect } = require('../../middleware/authMiddleware');
const upload = require('../../middleware/uploadMiddleware');
const validate = require('../../middleware/validateMiddleware');
const { expenseRules } = require('../../validators/expenseValidator');
const { autoCategorizeRules } = require('../../validators/aiValidator');

/**
 * @swagger
 * tags:
 *   name: Expenses
 *   description: Expense Management & Receipt OCR APIs
 */

router.use(protect);

/**
 * @swagger
 * /expenses:
 *   get:
 *     summary: Fetch expenses list with filtering and pagination
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of expenses
 *   post:
 *     summary: Create a new expense record
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Expense created
 */
router.route('/')
  .get(getExpenses)
  .post(expenseRules, validate, createExpense);

/**
 * @swagger
 * /expenses/auto-categorize:
 *   post:
 *     summary: AI auto-categorization of raw expense prompt
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Categorized response
 */
router.post('/auto-categorize', autoCategorizeRules, validate, autoCategorize);

/**
 * @swagger
 * /expenses/scan-receipt:
 *   post:
 *     summary: OCR scan receipt image file
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: OCR extracted data
 */
router.post('/scan-receipt', upload.single('receipt'), scanReceipt);

/**
 * @swagger
 * /expenses/{id}:
 *   get:
 *     summary: Get single expense details by ID
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *   put:
 *     summary: Update expense record
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *   delete:
 *     summary: Delete expense record
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 */
router.route('/:id')
  .get(getExpenseById)
  .put(expenseRules, validate, updateExpense)
  .delete(deleteExpense);

module.exports = router;
