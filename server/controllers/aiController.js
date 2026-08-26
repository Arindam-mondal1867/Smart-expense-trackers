const GroqService = require('../services/groqService');
const AnalyticsService = require('../services/analyticsService');
const Expense = require('../models/Expense');
const AIChat = require('../models/AIChat');
const asyncWrapper = require('../utils/asyncWrapper');
const ApiResponse = require('../utils/apiResponse');

const chatWithAI = asyncWrapper(async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return ApiResponse.error(res, 'Messages array is required', 400);
  }

  const userContext = await AnalyticsService.getUserDashboardMetrics(req.user.id);
  const aiResponseContent = await GroqService.generateFinancialChatResponse(messages, userContext);

  // Save to AIChat history
  let chatSession = await AIChat.findOne({ userId: req.user.id });
  if (!chatSession) {
    chatSession = new AIChat({ userId: req.user.id, messages: [] });
  }

  const lastUserMsg = messages[messages.length - 1];
  if (lastUserMsg) {
    chatSession.messages.push({ sender: 'user', content: lastUserMsg.content });
  }
  chatSession.messages.push({ sender: 'ai', content: aiResponseContent });
  await chatSession.save();

  return ApiResponse.success(res, { message: aiResponseContent }, 'AI Chat response generated');
});

const getHealthScore = asyncWrapper(async (req, res) => {
  const userContext = await AnalyticsService.getUserDashboardMetrics(req.user.id);
  const healthResult = await GroqService.calculateHealthScore({
    totalIncome: userContext.totalIncome,
    totalExpense: userContext.totalExpense,
    totalBudget: userContext.monthlyBudget,
  });

  return ApiResponse.success(res, healthResult, 'Financial Health Score calculated');
});

const getSpendingPrediction = asyncWrapper(async (req, res) => {
  const expenses = await Expense.find({ userId: req.user.id }).sort({ date: -1 }).limit(100);
  const prediction = await GroqService.predictSpending(expenses);

  return ApiResponse.success(res, prediction, 'Spending prediction computed');
});

const detectSubscriptions = asyncWrapper(async (req, res) => {
  const subscriptionCategoryExpenses = await Expense.find({
    userId: req.user.id,
    $or: [{ category: 'Subscriptions & Software' }, { isSubscription: true }],
  });

  const uniqueMerchants = {};
  subscriptionCategoryExpenses.forEach((item) => {
    const key = item.merchant || item.title;
    if (!uniqueMerchants[key]) {
      uniqueMerchants[key] = {
        name: key,
        amount: item.amount,
        category: item.category,
        occurrences: 1,
        lastDate: item.date,
      };
    } else {
      uniqueMerchants[key].occurrences += 1;
    }
  });

  const detectedSubscriptions = Object.values(uniqueMerchants);
  return ApiResponse.success(res, detectedSubscriptions, 'Subscriptions detected from expense history');
});

module.exports = {
  chatWithAI,
  getHealthScore,
  getSpendingPrediction,
  detectSubscriptions,
};
