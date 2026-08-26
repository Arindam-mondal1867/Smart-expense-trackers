const { body } = require('express-validator');
const { INCOME_SOURCES } = require('../config/constants');

const incomeRules = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Income title is required')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  body('amount')
    .isFloat({ gt: 0 })
    .withMessage('Amount must be a positive number'),
  body('source')
    .optional()
    .isIn(INCOME_SOURCES)
    .withMessage('Invalid income source category'),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format'),
];

module.exports = { incomeRules };
