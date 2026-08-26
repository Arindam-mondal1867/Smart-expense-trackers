const Notification = require('../models/Notification');
const asyncWrapper = require('../utils/asyncWrapper');
const ApiResponse = require('../utils/apiResponse');

const getNotifications = asyncWrapper(async (req, res) => {
  const notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(20);
  const unreadCount = await Notification.countDocuments({ userId: req.user.id, isRead: false });

  return ApiResponse.success(res, { notifications, unreadCount }, 'Notifications retrieved');
});

const markAsRead = asyncWrapper(async (req, res) => {
  await Notification.updateMany({ userId: req.user.id, isRead: false }, { isRead: true });
  return ApiResponse.success(res, null, 'Notifications marked as read');
});

module.exports = {
  getNotifications,
  markAsRead,
};
