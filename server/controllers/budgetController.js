const Budget = require('../models/Budget');
const asyncWrapper = require('../utils/asyncWrapper');
const ApiResponse = require('../utils/apiResponse');

const getBudget = asyncWrapper(async (req, res) => {
  const currentDate = new Date();
  const month = parseInt(req.query.month) || currentDate.getMonth() + 1;
  const year = parseInt(req.query.year) || currentDate.getFullYear();

  let budget = await Budget.findOne({ userId: req.user.id, month, year });
  if (!budget) {
    budget = {
      userId: req.user.id,
      month,
      year,
      totalBudget: 0,
      categoryBudgets: [],
    };
  }

  return ApiResponse.success(res, budget, 'Monthly budget retrieved');
});

const setBudget = asyncWrapper(async (req, res) => {
  const { month, year, totalBudget, categoryBudgets } = req.body;

  const budget = await Budget.findOneAndUpdate(
    { userId: req.user.id, month, year },
    { totalBudget, categoryBudgets: categoryBudgets || [] },
    { new: true, upsert: true, runValidators: true }
  );

  return ApiResponse.success(res, budget, 'Budget updated successfully');
});

module.exports = {
  getBudget,
  setBudget,
};
