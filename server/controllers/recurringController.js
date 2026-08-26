const RecurringExpense = require('../models/RecurringExpense');
const asyncWrapper = require('../utils/asyncWrapper');
const ApiResponse = require('../utils/apiResponse');

const getRecurringExpenses = asyncWrapper(async (req, res) => {
  const items = await RecurringExpense.find({ userId: req.user.id }).sort({ nextDueDate: 1 });
  return ApiResponse.success(res, items, 'Recurring expenses fetched');
});

const createRecurringExpense = asyncWrapper(async (req, res) => {
  const { title, amount, category, frequency, nextDueDate, autoDeduct } = req.body;

  const item = await RecurringExpense.create({
    userId: req.user.id,
    title,
    amount,
    category: category || 'Subscriptions & Software',
    frequency: frequency || 'Monthly',
    nextDueDate: nextDueDate || new Date(),
    autoDeduct: Boolean(autoDeduct),
  });

  return ApiResponse.success(res, item, 'Recurring expense created', 201);
});

const toggleRecurringStatus = asyncWrapper(async (req, res) => {
  const { status } = req.body;
  const item = await RecurringExpense.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { status },
    { new: true }
  );

  if (!item) {
    return ApiResponse.error(res, 'Recurring expense not found', 404);
  }

  return ApiResponse.success(res, item, 'Status updated');
});

const deleteRecurringExpense = asyncWrapper(async (req, res) => {
  const item = await RecurringExpense.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!item) {
    return ApiResponse.error(res, 'Recurring expense item not found', 404);
  }
  return ApiResponse.success(res, null, 'Recurring expense deleted');
});

module.exports = {
  getRecurringExpenses,
  createRecurringExpense,
  toggleRecurringStatus,
  deleteRecurringExpense,
};
