const Income = require('../models/Income');
const asyncWrapper = require('../utils/asyncWrapper');
const ApiResponse = require('../utils/apiResponse');

const getIncomes = asyncWrapper(async (req, res) => {
  const incomes = await Income.find({ userId: req.user.id }).sort({ date: -1 });
  return ApiResponse.success(res, incomes, 'Incomes fetched successfully');
});

const createIncome = asyncWrapper(async (req, res) => {
  const { title, amount, source, date, notes, isRecurring } = req.body;

  const income = await Income.create({
    userId: req.user.id,
    title,
    amount,
    source: source || 'Salary',
    date: date || new Date(),
    notes,
    isRecurring: Boolean(isRecurring),
  });

  return ApiResponse.success(res, income, 'Income created successfully', 201);
});

const updateIncome = asyncWrapper(async (req, res) => {
  const income = await Income.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    req.body,
    { new: true, runValidators: true }
  );

  if (!income) {
    return ApiResponse.error(res, 'Income record not found', 404);
  }

  return ApiResponse.success(res, income, 'Income record updated');
});

const deleteIncome = asyncWrapper(async (req, res) => {
  const income = await Income.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!income) {
    return ApiResponse.error(res, 'Income record not found', 404);
  }
  return ApiResponse.success(res, null, 'Income record deleted');
});

module.exports = {
  getIncomes,
  createIncome,
  updateIncome,
  deleteIncome,
};
