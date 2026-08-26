const { body } = require('express-validator');

const savingsGoalRules = [
  body('title').trim().notEmpty().withMessage('Goal title is required'),
  body('targetAmount').isNumeric().withMessage('Target amount must be a number').custom((val) => val > 0).withMessage('Target amount must be greater than 0'),
  body('targetDate').isISO8601().withMessage('Target date must be a valid date'),
];

module.exports = { savingsGoalRules };
