const jwt = require('jsonwebtoken');
const env = require('../config/env');

const generateAccessToken = (userId, role = 'user') => {
  return jwt.sign(
    { id: userId, role },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRE }
  );
};

const generateRefreshToken = (userId) => {
  return jwt.sign(
    { id: userId },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRE }
  );
};

module.exports = { generateAccessToken, generateRefreshToken };
