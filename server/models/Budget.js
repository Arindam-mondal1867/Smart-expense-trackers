const mongoose = require('mongoose');

const categoryBudgetSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
  },
  allocatedAmount: {
    type: Number,
    required: true,
    min: [0, 'Allocated amount must be non-negative'],
  },
});

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
    },
    totalBudget: {
      type: Number,
      required: true,
      min: [0, 'Total budget cannot be negative'],
    },
    categoryBudgets: [categoryBudgetSchema],
  },
  {
    timestamps: true,
  }
);

budgetSchema.index({ userId: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Budget', budgetSchema);
