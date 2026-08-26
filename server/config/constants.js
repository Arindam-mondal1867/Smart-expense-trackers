const EXPENSE_CATEGORIES = Object.freeze([
  'Housing & Rent',
  'Groceries & Food',
  'Dining Out',
  'Transportation & Fuel',
  'Utilities & Bills',
  'Entertainment & Leisure',
  'Healthcare & Medical',
  'Shopping & Clothes',
  'Subscriptions & Software',
  'Education & Books',
  'Travel & Vacation',
  'Financial & Investments',
  'Miscellaneous',
]);

const INCOME_SOURCES = Object.freeze([
  'Salary',
  'Freelance & Side Hustle',
  'Business Profits',
  'Investments & Dividends',
  'Rental Income',
  'Gifts & Bonus',
  'Other Income',
]);

const PAYMENT_METHODS = Object.freeze([
  'Credit Card',
  'Debit Card',
  'UPI / Digital Wallet',
  'Net Banking',
  'Cash',
  'Crypto',
]);

const RECURRING_FREQUENCIES = Object.freeze([
  'Daily',
  'Weekly',
  'Bi-Weekly',
  'Monthly',
  'Quarterly',
  'Yearly',
]);

const RECURRING_STATUSES = Object.freeze([
  'Active',
  'Paused',
  'Cancelled',
]);

const SAVINGS_CATEGORIES = Object.freeze([
  'Emergency Fund',
  'Vacation & Travel',
  'Car Purchase',
  'Home Downpayment',
  'Gadgets & Tech',
  'Investment',
  'Other',
]);

const USER_ROLES = Object.freeze([
  'user',
  'admin',
]);

const DEFAULT_CURRENCY = 'INR';

const DEFAULT_PAGINATION = Object.freeze({
  PAGE: 1,
  LIMIT: 20,
});

module.exports = {
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  PAYMENT_METHODS,
  RECURRING_FREQUENCIES,
  RECURRING_STATUSES,
  SAVINGS_CATEGORIES,
  USER_ROLES,
  DEFAULT_CURRENCY,
  DEFAULT_PAGINATION,
};
