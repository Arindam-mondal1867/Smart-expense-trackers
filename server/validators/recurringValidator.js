const { body } = require('express-validator');
const { RECURRING_FREQUENCIES, EXPENSE_CATEGORIES } = require('../config/constants');

const recurringRules = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Recurring expense title is required'),
  body('amount')
    .isFloat({ gt: 0 })
    .withMessage('Amount must be a positive number'),
  body('category')
    .optional()
    .isIn(EXPENSE_CATEGORIES)
    .withMessage('Invalid expense category'),
  body('frequency')
    .optional()
    .isIn(RECURRING_FREQUENCIES)
    .withMessage('Invalid recurring frequency'),
  body('nextDueDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format'),
];

module.exports = { recurringRules };
