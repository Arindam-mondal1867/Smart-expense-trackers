const { body } = require('express-validator');

const budgetRules = [
  body('month').isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
  body('year').isInt({ min: 2020, max: 2100 }).withMessage('Year must be a valid 4-digit year'),
  body('totalBudget').isNumeric().withMessage('Total budget must be a number').custom((val) => val >= 0).withMessage('Total budget cannot be negative'),
  body('categoryBudgets').optional().isArray().withMessage('Category budgets must be an array'),
];

module.exports = { budgetRules };
