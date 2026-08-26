const { body } = require('express-validator');

const chatRules = [
  body('messages')
    .isArray({ min: 1 })
    .withMessage('Messages must be a non-empty array'),
  body('messages.*.role')
    .isIn(['system', 'user', 'assistant'])
    .withMessage('Invalid message role'),
  body('messages.*.content')
    .notEmpty()
    .withMessage('Message content cannot be empty'),
];

const autoCategorizeRules = [
  body('prompt')
    .trim()
    .notEmpty()
    .withMessage('Prompt text is required for AI auto-categorization'),
];

module.exports = { chatRules, autoCategorizeRules };
