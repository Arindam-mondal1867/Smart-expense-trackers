const SavingsGoal = require('../models/SavingsGoal');
const asyncWrapper = require('../utils/asyncWrapper');
const ApiResponse = require('../utils/apiResponse');

const getSavingsGoals = asyncWrapper(async (req, res) => {
  const goals = await SavingsGoal.find({ userId: req.user.id }).sort({ targetDate: 1 });
  return ApiResponse.success(res, goals, 'Savings goals fetched');
});

const createSavingsGoal = asyncWrapper(async (req, res) => {
  const { title, targetAmount, currentAmount, category, targetDate } = req.body;

  const goal = await SavingsGoal.create({
    userId: req.user.id,
    title,
    targetAmount,
    currentAmount: currentAmount || 0,
    category: category || 'Emergency Fund',
    targetDate,
    isCompleted: (currentAmount || 0) >= targetAmount,
  });

  return ApiResponse.success(res, goal, 'Savings goal created successfully', 201);
});

const updateSavingsProgress = asyncWrapper(async (req, res) => {
  const { amountToAdd } = req.body;
  const goal = await SavingsGoal.findOne({ _id: req.params.id, userId: req.user.id });

  if (!goal) {
    return ApiResponse.error(res, 'Savings goal not found', 404);
  }

  goal.currentAmount += parseFloat(amountToAdd || 0);
  if (goal.currentAmount >= goal.targetAmount) {
    goal.isCompleted = true;
  }
  await goal.save();

  return ApiResponse.success(res, goal, 'Savings progress updated');
});

const deleteSavingsGoal = asyncWrapper(async (req, res) => {
  const goal = await SavingsGoal.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!goal) {
    return ApiResponse.error(res, 'Savings goal not found', 404);
  }
  return ApiResponse.success(res, null, 'Savings goal deleted');
});

module.exports = {
  getSavingsGoals,
  createSavingsGoal,
  updateSavingsProgress,
  deleteSavingsGoal,
};
