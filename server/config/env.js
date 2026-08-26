const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const env = {
  // Server Port & Host Settings
  PORT: parseInt(process.env.PORT || '5000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',

  // Database Settings
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smart-expense-tracker',
  MONGO_CONNECT_TIMEOUT_MS: parseInt(process.env.MONGO_CONNECT_TIMEOUT_MS || '3000', 10),

  // JWT Security Tokens
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || 'smart_expense_tracker_jwt_access_secret_key_2026',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'smart_expense_tracker_jwt_refresh_secret_key_2026',
  JWT_ACCESS_EXPIRE: process.env.JWT_ACCESS_EXPIRE || '15m',
  JWT_REFRESH_EXPIRE: process.env.JWT_REFRESH_EXPIRE || '7d',
  REFRESH_TOKEN_MAX_AGE_MS: 7 * 24 * 60 * 60 * 1000, // 7 days in ms

  // Groq AI Integration
  GROQ_API_KEY: process.env.GROQ_API_KEY || '',
  GROQ_MODEL: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',

  // Email / SMTP Settings
  SMTP_HOST: process.env.SMTP_HOST || 'smtp.mailtrap.io',
  SMTP_PORT: parseInt(process.env.SMTP_PORT || '2525', 10),
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  FROM_EMAIL: process.env.FROM_EMAIL || 'no-reply@smartexpensetracker.com',
  FROM_NAME: process.env.FROM_NAME || 'Smart Expense Tracker AI',

  // File Upload Limits
  MAX_FILE_SIZE_BYTES: parseInt(process.env.MAX_FILE_SIZE_BYTES || `${5 * 1024 * 1024}`, 10), // 5MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'],
};

module.exports = Object.freeze(env);
