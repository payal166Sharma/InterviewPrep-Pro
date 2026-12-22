const { Notification } = require('../models');
const { asyncHandler, ApiError } = require('../utils/helpers');
const { syncReminders } = require('../services/notificationService');

exports.list = asyncHandler(async (req, res) => {
  await syncReminders(req.user.id);
  const notifications = await Notification.findAll({ where: { userId: req.user.id }, order: [['createdAt', 'DESC'], ['id', 'DESC']], limit: 100 });
  res.json({ notifications, unread: notifications.filter((n) => !n.isRead).length });
});

exports.unreadCount = asyncHandler(async (req, res) => {
  await syncReminders(req.user.id);
  res.json({ unread: await Notification.count({ where: { userId: req.user.id, isRead: false } }) });
});

exports.markRead = asyncHandler(async (req, res) => {
  const n = await Notification.findOne({ where: { id: req.params.id, userId: req.user.id } });
  if (!n) throw new ApiError(404, 'Notification not found.');
  await n.update({ isRead: true });
  res.json({ notification: n });
});

exports.markAllRead = asyncHandler(async (req, res) => {
  await Notification.update({ isRead: true }, { where: { userId: req.user.id, isRead: false } });
  res.json({ message: 'All notifications marked as read.' });
});

exports.remove = asyncHandler(async (req, res) => {
  const n = await Notification.findOne({ where: { id: req.params.id, userId: req.user.id } });
  if (!n) throw new ApiError(404, 'Notification not found.');
  await n.destroy();
  res.json({ message: 'Notification deleted.' });
});
