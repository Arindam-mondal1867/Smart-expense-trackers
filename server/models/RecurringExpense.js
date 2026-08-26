const mongoose = require('mongoose');
const { RECURRING_FREQUENCIES, RECURRING_STATUSES, EXPENSE_CATEGORIES } = require('../config/constants');

const recurringExpenseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than 0'],
    },
    category: {
      type: String,
      required: true,
      default: EXPENSE_CATEGORIES[8], // Subscriptions & Software
    },
    frequency: {
      type: String,
      enum: RECURRING_FREQUENCIES,
      default: 'Monthly',
    },
    nextDueDate: {
      type: Date,
      required: true,
    },
    autoDeduct: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: RECURRING_STATUSES,
      default: RECURRING_STATUSES[0], // Active
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('RecurringExpense', recurringExpenseSchema);
