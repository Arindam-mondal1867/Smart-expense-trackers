const Expense = require('../models/Expense');
const GroqService = require('../services/groqService');
const OCRService = require('../services/ocrService');
const asyncWrapper = require('../utils/asyncWrapper');
const ApiResponse = require('../utils/apiResponse');
const { DEFAULT_PAGINATION } = require('../config/constants');

const getExpenses = asyncWrapper(async (req, res) => {
  const {
    search,
    category,
    startDate,
    endDate,
    page = DEFAULT_PAGINATION.PAGE,
    limit = DEFAULT_PAGINATION.LIMIT,
  } = req.query;

  const query = { userId: req.user.id };

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { merchant: { $regex: search, $options: 'i' } },
      { notes: { $regex: search, $options: 'i' } },
    ];
  }

  if (category && category !== 'All') {
    query.category = category;
  }

  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  const pageNum = parseInt(page, 10) || DEFAULT_PAGINATION.PAGE;
  const limitNum = parseInt(limit, 10) || DEFAULT_PAGINATION.LIMIT;
  const skip = (pageNum - 1) * limitNum;

  const total = await Expense.countDocuments(query);
  const expenses = await Expense.find(query)
    .sort({ date: -1 })
    .skip(skip)
    .limit(limitNum);

  return ApiResponse.success(res, expenses, 'Expenses fetched', 200, {
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum) || 1,
  });
});

const createExpense = asyncWrapper(async (req, res) => {
  const { title, amount, category, merchant, paymentMethod, date, notes, isSubscription, tags } = req.body;

  const expense = await Expense.create({
    userId: req.user.id,
    title,
    amount,
    category: category || 'Miscellaneous',
    merchant: merchant || 'General Merchant',
    paymentMethod: paymentMethod || 'Credit Card',
    date: date || new Date(),
    notes,
    isSubscription: Boolean(isSubscription),
    tags: tags || [],
  });

  return ApiResponse.success(res, expense, 'Expense created successfully', 201);
});

const getExpenseById = asyncWrapper(async (req, res) => {
  const expense = await Expense.findOne({ _id: req.params.id, userId: req.user.id });
  if (!expense) {
    return ApiResponse.error(res, 'Expense item not found', 404);
  }
  return ApiResponse.success(res, expense, 'Expense retrieved');
});

const updateExpense = asyncWrapper(async (req, res) => {
  const expense = await Expense.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    req.body,
    { new: true, runValidators: true }
  );

  if (!expense) {
    return ApiResponse.error(res, 'Expense item not found', 404);
  }

  return ApiResponse.success(res, expense, 'Expense updated successfully');
});

const deleteExpense = asyncWrapper(async (req, res) => {
  const expense = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!expense) {
    return ApiResponse.error(res, 'Expense item not found', 404);
  }
  return ApiResponse.success(res, null, 'Expense deleted successfully');
});

const autoCategorize = asyncWrapper(async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) {
    return ApiResponse.error(res, 'Prompt text is required for AI categorization', 400);
  }

  const result = await GroqService.categorizeExpense(prompt);
  return ApiResponse.success(res, result, 'Expense auto-categorized by Groq AI');
});

const scanReceipt = asyncWrapper(async (req, res) => {
  if (!req.file) {
    return ApiResponse.error(res, 'Receipt file image is required', 400);
  }

  const ocrResult = await OCRService.scanReceipt(req.file.path);
  return ApiResponse.success(res, ocrResult, 'Receipt OCR completed');
});

module.exports = {
  getExpenses,
  createExpense,
  getExpenseById,
  updateExpense,
  deleteExpense,
  autoCategorize,
  scanReceipt,
};
