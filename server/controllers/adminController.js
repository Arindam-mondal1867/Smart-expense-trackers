const User = require('../models/User');
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const asyncWrapper = require('../utils/asyncWrapper');
const ApiResponse = require('../utils/apiResponse');

const getGlobalStats = asyncWrapper(async (req, res) => {
  const totalUsers = await User.countDocuments();
  const totalExpensesCount = await Expense.countDocuments();
  const totalIncomesCount = await Income.countDocuments();

  const expenseTotalAgg = await Expense.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]);
  const incomeTotalAgg = await Income.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]);

  return ApiResponse.success(res, {
    totalUsers,
    totalExpensesCount,
    totalIncomesCount,
    totalPlatformExpenseVolume: expenseTotalAgg[0]?.total || 0,
    totalPlatformIncomeVolume: incomeTotalAgg[0]?.total || 0,
  }, 'Global platform admin metrics retrieved');
});

const getAllUsers = asyncWrapper(async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  return ApiResponse.success(res, users, 'All system users fetched for admin');
});

module.exports = {
  getGlobalStats,
  getAllUsers,
};
