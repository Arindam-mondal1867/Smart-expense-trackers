const mongoose = require('mongoose');
const { SAVINGS_CATEGORIES } = require('../config/constants');

const savingsGoalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Goal title is required'],
      trim: true,
    },
    targetAmount: {
      type: Number,
      required: [true, 'Target amount is required'],
      min: [1, 'Target amount must be greater than 0'],
    },
    currentAmount: {
      type: Number,
      default: 0,
      min: [0, 'Current savings amount cannot be negative'],
    },
    category: {
      type: String,
      enum: SAVINGS_CATEGORIES,
      default: SAVINGS_CATEGORIES[0], // Emergency Fund
    },
    targetDate: {
      type: Date,
      required: [true, 'Target date is required'],
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('SavingsGoal', savingsGoalSchema);
