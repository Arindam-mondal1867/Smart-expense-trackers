const User = require('../models/User');
const Expense = require('../models/Expense');
const Income = require('../models/Income');
const Budget = require('../models/Budget');
const SavingsGoal = require('../models/SavingsGoal');
const RecurringExpense = require('../models/RecurringExpense');
const logger = require('../utils/logger');
const { DEFAULT_CURRENCY } = require('./constants');

const seedDefaultUsers = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      logger.info('[Seed] Database empty. Seeding default demo accounts and rich financial dataset...');

      const demoUser = await User.create({
        name: 'Demo User',
        email: 'demo@tracker.com',
        password: 'password123',
        role: 'user',
        currency: DEFAULT_CURRENCY,
      });

      await User.create({
        name: 'Admin User',
        email: 'admin@tracker.com',
        password: 'password123',
        role: 'admin',
        currency: DEFAULT_CURRENCY,
      });

      const currentDate = new Date();
      const currentMonth = currentDate.getMonth() + 1;
      const currentYear = currentDate.getFullYear();

      // Seed Incomes
      await Income.create([
        {
          userId: demoUser._id,
          title: 'Monthly Tech Salary',
          amount: 85000,
          source: 'Salary',
          date: new Date(currentYear, currentDate.getMonth(), 1),
        },
        {
          userId: demoUser._id,
          title: 'Full-Stack Freelancing Project',
          amount: 20000,
          source: 'Freelance & Side Hustle',
          date: new Date(currentYear, currentDate.getMonth(), 10),
        },
        {
          userId: demoUser._id,
          title: 'Mutual Funds SIP Dividend',
          amount: 3500,
          source: 'Investments & Dividends',
          date: new Date(currentYear, currentDate.getMonth(), 15),
        },
      ]);

      // Seed Expenses
      await Expense.create([
        {
          userId: demoUser._id,
          title: 'Apartment Rent (2BHK)',
          amount: 18000,
          category: 'Housing & Rent',
          merchant: 'Landlord / Society',
          paymentMethod: 'UPI / Digital Wallet',
          date: new Date(currentYear, currentDate.getMonth(), 2),
        },
        {
          userId: demoUser._id,
          title: 'Weekly Grocery Stockup',
          amount: 3450,
          category: 'Groceries & Food',
          merchant: 'Blinkit & Zepto',
          paymentMethod: 'UPI / Digital Wallet',
          date: new Date(currentYear, currentDate.getMonth(), 5),
        },
        {
          userId: demoUser._id,
          title: 'Team Dinner & Dining Out',
          amount: 2200,
          category: 'Dining Out',
          merchant: 'Barbeque Nation',
          paymentMethod: 'Credit Card',
          date: new Date(currentYear, currentDate.getMonth(), 8),
        },
        {
          userId: demoUser._id,
          title: 'Metro Pass & Fuel',
          amount: 2500,
          category: 'Transportation & Fuel',
          merchant: 'Indian Oil / Metro',
          paymentMethod: 'Debit Card',
          date: new Date(currentYear, currentDate.getMonth(), 12),
        },
        {
          userId: demoUser._id,
          title: 'Electricity & High-Speed WiFi Bill',
          amount: 1950,
          category: 'Utilities & Bills',
          merchant: 'Airtel Broadband & BESCOM',
          paymentMethod: 'Net Banking',
          date: new Date(currentYear, currentDate.getMonth(), 14),
        },
        {
          userId: demoUser._id,
          title: 'Netflix Premium 4K Plan',
          amount: 649,
          category: 'Subscriptions & Software',
          merchant: 'Netflix India',
          paymentMethod: 'Credit Card',
          isSubscription: true,
          date: new Date(currentYear, currentDate.getMonth(), 18),
        },
        {
          userId: demoUser._id,
          title: 'Spotify Family Subscription',
          amount: 179,
          category: 'Subscriptions & Software',
          merchant: 'Spotify India',
          paymentMethod: 'Credit Card',
          isSubscription: true,
          date: new Date(currentYear, currentDate.getMonth(), 20),
        },
      ]);

      // Seed Monthly Budget
      await Budget.create({
        userId: demoUser._id,
        month: currentMonth,
        year: currentYear,
        totalBudget: 45000,
        categoryLimits: {
          'Housing & Rent': 20000,
          'Groceries & Food': 10000,
          'Dining Out': 5000,
          'Transportation & Fuel': 4000,
          'Utilities & Bills': 3000,
          'Subscriptions & Software': 3000,
        },
      });

      // Seed Savings Goals
      await SavingsGoal.create([
        {
          userId: demoUser._id,
          title: '6-Month Emergency Fund',
          targetAmount: 150000,
          currentAmount: 95000,
          targetDate: new Date(currentYear, 11, 31),
          category: 'Emergency Fund',
        },
        {
          userId: demoUser._id,
          title: 'MacBook Pro M3 Dev Setup',
          targetAmount: 160000,
          currentAmount: 110000,
          targetDate: new Date(currentYear + 1, 3, 30),
          category: 'Gadgets & Tech',
        },
        {
          userId: demoUser._id,
          title: 'Goa Annual Vacation Fund',
          targetAmount: 40000,
          currentAmount: 40000,
          targetDate: new Date(currentYear, 10, 15),
          category: 'Vacation & Travel',
        },
      ]);

      // Seed Recurring Expenses
      await RecurringExpense.create([
        {
          userId: demoUser._id,
          title: 'Fiber Broadband 300Mbps',
          amount: 999,
          category: 'Utilities & Bills',
          frequency: 'Monthly',
          status: 'Active',
          nextDueDate: new Date(currentYear, currentDate.getMonth() + 1, 5),
        },
        {
          userId: demoUser._id,
          title: 'Netflix Premium 4K',
          amount: 649,
          category: 'Subscriptions & Software',
          frequency: 'Monthly',
          status: 'Active',
          nextDueDate: new Date(currentYear, currentDate.getMonth() + 1, 18),
        },
        {
          userId: demoUser._id,
          title: 'Fitness Gym Membership',
          amount: 2000,
          category: 'Healthcare & Medical',
          frequency: 'Monthly',
          status: 'Active',
          nextDueDate: new Date(currentYear, currentDate.getMonth() + 1, 1),
        },
      ]);

      logger.success('[Seed] Complete demo data initialized in ₹ INR: demo@tracker.com / admin@tracker.com (Password: password123)');
    }
  } catch (error) {
    logger.warn('[Seed Warning] User seeding skipped or errored:', error.message);
  }
};

module.exports = seedDefaultUsers;

