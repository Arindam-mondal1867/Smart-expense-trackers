const mongoose = require('mongoose');
const { EXPENSE_CATEGORIES, PAYMENT_METHODS } = require('../config/constants');

const expenseSchema = new mongoose.Schema(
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
      required: [true, 'Category is required'],
      enum: EXPENSE_CATEGORIES,
      default: EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1], // Miscellaneous
    },
    merchant: {
      type: String,
      trim: true,
      default: 'General Merchant',
    },
    paymentMethod: {
      type: String,
      enum: PAYMENT_METHODS,
      default: PAYMENT_METHODS[0], // Credit Card
    },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    receiptUrl: {
      type: String,
      default: '',
    },
    isSubscription: {
      type: Boolean,
      default: false,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Expense', expenseSchema);
