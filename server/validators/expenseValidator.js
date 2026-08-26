const { body } = require('express-validator');
const { EXPENSE_CATEGORIES, PAYMENT_METHODS } = require('../config/constants');

const expenseRules = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Expense title is required')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  body('amount')
    .isFloat({ gt: 0 })
    .withMessage('Amount must be a positive number'),
  body('category')
    .optional()
    .isIn(EXPENSE_CATEGORIES)
    .withMessage('Invalid expense category selection'),
  body('paymentMethod')
    .optional()
    .isIn(PAYMENT_METHODS)
    .withMessage('Invalid payment method'),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format'),
];

module.exports = { expenseRules };
