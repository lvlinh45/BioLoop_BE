import asyncHandler from "express-async-handler";
import Notification from "../models/notification.model.js";

// @desc    Get notifications for current user
// @route   GET /api/v1/notifications
// @access  Private
export const getNotifications = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;

  const query = { recipient: req.user.id };

  // Filter by read status
  if (req.query.is_read !== undefined && req.query.is_read !== "") {
    query.is_read = req.query.is_read === "true";
  }

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(query).sort("-createdAt").skip(skip).limit(limit).lean(),
    Notification.countDocuments(query),
    Notification.countDocuments({ recipient: req.user.id, is_read: false }),
  ]);

  res.status(200).json({
    success: true,
    data: notifications,
    unreadCount,
    total,
    pagination: {
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
});

// @desc    Mark a notification as read
// @route   PUT /api/v1/notifications/:id/read
// @access  Private
export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({
    _id: req.params.id,
    recipient: req.user.id,
  });

  if (!notification) {
    return res.status(404).json({ success: false, message: "Notification not found" });
  }

  notification.is_read = true;
  await notification.save();

  res.status(200).json({ success: true, data: notification });
});

// @desc    Mark all notifications as read
// @route   PUT /api/v1/notifications/read-all
// @access  Private
export const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user.id, is_read: false },
    { is_read: true }
  );

  res.status(200).json({ success: true, message: "All notifications marked as read" });
});

// @desc    Get unread notification count
// @route   GET /api/v1/notifications/unread-count
// @access  Private
export const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({
    recipient: req.user.id,
    is_read: false,
  });

  res.status(200).json({ success: true, data: { count } });
});

// @desc    Delete a notification
// @route   DELETE /api/v1/notifications/:id
// @access  Private
export const deleteNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndDelete({
    _id: req.params.id,
    recipient: req.user.id,
  });

  if (!notification) {
    return res.status(404).json({ success: false, message: "Notification not found" });
  }

  res.status(200).json({ success: true, data: {} });
});
