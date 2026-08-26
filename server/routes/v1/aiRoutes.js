const express = require('express');
const router = express.Router();
const {
  chatWithAI,
  getHealthScore,
  getSpendingPrediction,
  detectSubscriptions,
} = require('../../controllers/aiController');
const { protect } = require('../../middleware/authMiddleware');
const validate = require('../../middleware/validateMiddleware');
const { chatRules } = require('../../validators/aiValidator');

/**
 * @swagger
 * tags:
 *   name: AI Assistant
 *   description: Groq AI Financial Intelligence APIs
 */

router.use(protect);

/**
 * @swagger
 * /ai/chat:
 *   post:
 *     summary: Chat with Groq AI Financial Advisor
 *     tags: [AI Assistant]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: AI advice response generated
 */
router.post('/chat', chatRules, validate, chatWithAI);

/**
 * @swagger
 * /ai/health-score:
 *   get:
 *     summary: Calculate user financial health score & recommendations
 *     tags: [AI Assistant]
 *     security:
 *       - bearerAuth: []
 */
router.get('/health-score', getHealthScore);

/**
 * @swagger
 * /ai/predict-spending:
 *   get:
 *     summary: Compute AI spending prediction for next period
 *     tags: [AI Assistant]
 *     security:
 *       - bearerAuth: []
 */
router.get('/predict-spending', getSpendingPrediction);

/**
 * @swagger
 * /ai/subscriptions:
 *   get:
 *     summary: Detect active subscriptions from expense history
 *     tags: [AI Assistant]
 *     security:
 *       - bearerAuth: []
 */
router.get('/subscriptions', detectSubscriptions);

module.exports = router;
