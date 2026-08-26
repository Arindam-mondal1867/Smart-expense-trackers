const Expense = require('../models/Expense');
const Income = require('../models/Income');
const Budget = require('../models/Budget');
const mongoose = require('mongoose');

class AnalyticsService {
  static async getUserDashboardMetrics(userId) {
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    const startOfMonth = new Date(currentYear, currentMonth - 1, 1);
    const endOfMonth = new Date(currentYear, currentMonth, 0, 23, 59, 59);

    // Total Incomes
    const incomeAgg = await Income.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const totalIncome = incomeAgg[0]?.total || 0;

    // Total Expenses
    const expenseAgg = await Expense.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const totalExpense = expenseAgg[0]?.total || 0;

    // Monthly Expenses
    const monthlyExpenseAgg = await Expense.aggregate([
      { $match: { userId: userObjectId, date: { $gte: startOfMonth, $lte: endOfMonth } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const monthlyExpense = monthlyExpenseAgg[0]?.total || 0;

    // Category Breakdown
    const categoryBreakdown = await Expense.aggregate([
      { $match: { userId: userObjectId, date: { $gte: startOfMonth, $lte: endOfMonth } } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]);

    // Monthly Budget
    const currentBudget = await Budget.findOne({ userId, month: currentMonth, year: currentYear });

    return {
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense,
      monthlyExpense,
      monthlyBudget: currentBudget ? currentBudget.totalBudget : 0,
      categoryBreakdown: categoryBreakdown.map((item) => ({
        category: item._id,
        amount: item.total,
      })),
    };
  }
}

module.exports = AnalyticsService;
