const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const asyncWrapper = require('../utils/asyncWrapper');
const ApiResponse = require('../utils/apiResponse');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateToken');
const sendEmail = require('../config/nodemailer');
const env = require('../config/env');
const crypto = require('crypto');

const register = asyncWrapper(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return ApiResponse.error(res, 'Email address is already registered', 400);
  }

  const userRole = role === 'admin' ? 'admin' : 'user';
  const user = await User.create({
    name,
    email,
    password,
    role: userRole,
  });

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshTokenStr = generateRefreshToken(user._id);

  // Store refresh token
  await RefreshToken.create({
    userId: user._id,
    token: refreshTokenStr,
    expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_MAX_AGE_MS),
  });

  res.cookie('refreshToken', refreshTokenStr, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: env.REFRESH_TOKEN_MAX_AGE_MS,
  });

  return ApiResponse.success(
    res,
    {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        currency: user.currency,
      },
      accessToken,
    },
    'User registered successfully',
    201
  );
});

const login = asyncWrapper(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return ApiResponse.error(res, 'Invalid email or password credentials', 401);
  }

  const accessToken = generateAccessToken(user._id, user.role);
  const refreshTokenStr = generateRefreshToken(user._id);

  await RefreshToken.create({
    userId: user._id,
    token: refreshTokenStr,
    expiresAt: new Date(Date.now() + env.REFRESH_TOKEN_MAX_AGE_MS),
  });

  res.cookie('refreshToken', refreshTokenStr, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: env.REFRESH_TOKEN_MAX_AGE_MS,
  });

  return ApiResponse.success(
    res,
    {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        currency: user.currency,
      },
      accessToken,
    },
    'Logged in successfully'
  );
});

const refreshToken = asyncWrapper(async (req, res) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  if (!token) {
    return ApiResponse.error(res, 'Refresh token required', 401);
  }

  const storedToken = await RefreshToken.findOne({ token, isRevoked: false });
  if (!storedToken || storedToken.expiresAt < new Date()) {
    return ApiResponse.error(res, 'Invalid or expired refresh token', 401);
  }

  const user = await User.findById(storedToken.userId);
  if (!user) {
    return ApiResponse.error(res, 'User not found', 404);
  }

  const newAccessToken = generateAccessToken(user._id, user.role);
  return ApiResponse.success(res, { accessToken: newAccessToken }, 'Access token refreshed');
});

const logout = asyncWrapper(async (req, res) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  if (token) {
    await RefreshToken.updateOne({ token }, { isRevoked: true });
  }

  res.clearCookie('refreshToken');
  return ApiResponse.success(res, null, 'Logged out successfully');
});

const getMe = asyncWrapper(async (req, res) => {
  const user = await User.findById(req.user.id);
  return ApiResponse.success(res, { user }, 'User profile retrieved');
});

const forgotPassword = asyncWrapper(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    return ApiResponse.success(res, null, 'If email exists, a password reset link has been dispatched');
  }

  const resetToken = crypto.randomBytes(20).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 mins
  await user.save();

  const resetUrl = `${env.CLIENT_URL}/reset-password/${resetToken}`;
  await sendEmail({
    to: user.email,
    subject: 'Smart Expense Tracker - Password Reset Token',
    html: `<h3>Password Reset Requested</h3><p>Click <a href="${resetUrl}">here</a> to reset your password. Token valid for 10 mins.</p>`,
  });

  return ApiResponse.success(res, null, 'If email exists, a password reset link has been dispatched');
});

const resetPassword = asyncWrapper(async (req, res) => {
  const { token, password } = req.body;
  const resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return ApiResponse.error(res, 'Invalid or expired password reset token', 400);
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  return ApiResponse.success(res, null, 'Password updated successfully. You can now login.');
});

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
};
