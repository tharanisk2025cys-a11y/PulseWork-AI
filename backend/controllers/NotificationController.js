const mongoose = require("mongoose");
const Notification = require("../models/Notification");
const { sendAnnouncement } = require("../utils/notificationService");
const { logger, logAudit } = require("../config/logger");

// GET /api/notifications
// Get the logged-in user's notification history and unread count.
const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;

    const notifications = await Notification.find({
      recipient: userId,
    })
      .populate("actor", "name email role")
      .populate("task", "title status")
      .populate("project", "name status")
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const unreadCount = await Notification.countDocuments({
      recipient: userId,
      isRead: false,
    });

    return res.status(200).json({
      success: true,
      notifications,
      unreadCount,
    });
  } catch (error) {
    logger.error("Get notifications error", { error: error.message });

    return res.status(500).json({
      success: false,
      message: "Unable to fetch notifications",
    });
  }
};

// POST /api/notifications/announcement
// Broadcast a common announcement to all active users (Admin & Manager).
const createAnnouncement = async (req, res) => {
  try {
    const { title, message } = req.body;

    if (!title?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Announcement title and message are required",
      });
    }

    const notifications = await sendAnnouncement({
      actorId: req.user.id,
      title: title.trim(),
      message: message.trim(),
    });

    logger.info("Announcement broadcast sent", {
      actorId: req.user.id,
      role: req.user.role,
      recipientsCount: notifications.length,
    });

    logAudit({
      action: "ANNOUNCEMENT_BROADCAST",
      actorId: req.user.id,
      actorRole: req.user.role,
      targetType: "Notification",
      details: `Broadcast announcement "${title.trim()}" to ${notifications.length} users`,
      ip: req.ip,
    });

    return res.status(201).json({
      success: true,
      message: `Announcement sent to ${notifications.length} workspace members`,
      recipientsCount: notifications.length,
    });
  } catch (error) {
    logger.error("Create announcement error", { error: error.message });

    return res.status(500).json({
      success: false,
      message: "Unable to send announcement",
    });
  }
};

// PATCH /api/notifications/:id/read
// Mark one notification as read.
const markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID",
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: id,
        recipient: userId,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      },
      {
        new: true,
      }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    const unreadCount = await Notification.countDocuments({
      recipient: userId,
      isRead: false,
    });

    return res.status(200).json({
      success: true,
      message: "Notification marked as read",
      notification,
      unreadCount,
    });
  } catch (error) {
    logger.error("Mark notification read error", { error: error.message });

    return res.status(500).json({
      success: false,
      message: "Unable to update notification",
    });
  }
};

// PATCH /api/notifications/read-all
// Mark all notifications belonging to the logged-in user as read.
const markAllNotificationsAsRead = async (req, res) => {
  try {
    const userId = req.user.id;

    await Notification.updateMany(
      {
        recipient: userId,
        isRead: false,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      }
    );

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read",
      unreadCount: 0,
    });
  } catch (error) {
    logger.error("Mark all notifications read error", { error: error.message });

    return res.status(500).json({
      success: false,
      message: "Unable to mark notifications as read",
    });
  }
};

module.exports = {
  getNotifications,
  createAnnouncement,
  markNotificationAsRead,
  markAllNotificationsAsRead,
};
