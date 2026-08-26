const User = require('../models/User');
const asyncWrapper = require('../utils/asyncWrapper');
const ApiResponse = require('../utils/apiResponse');

const updateProfile = asyncWrapper(async (req, res) => {
  const { name, currency } = req.body;
  const user = await User.findById(req.user.id);

  if (!user) {
    return ApiResponse.error(res, 'User not found', 404);
  }

  if (name) user.name = name;
  if (currency) user.currency = currency;

  await user.save();
  return ApiResponse.success(res, { user }, 'Profile updated successfully');
});

const uploadAvatar = asyncWrapper(async (req, res) => {
  if (!req.file) {
    return ApiResponse.error(res, 'Please upload an image file', 400);
  }

  const avatarUrl = `/uploads/${req.file.filename}`;
  const user = await User.findByIdAndUpdate(req.user.id, { avatar: avatarUrl }, { new: true });

  return ApiResponse.success(res, { user, avatarUrl }, 'Avatar uploaded successfully');
});

module.exports = {
  updateProfile,
  uploadAvatar,
};
