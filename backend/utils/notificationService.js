const mongoose = require("mongoose");
const Notification = require("../models/Notification");
const User = require("../models/User");
const { getIO } = require("../config/socket");
const { logger } = require("../config/logger");

const getId = (value) => {
  if (!value) return null;
  const id = value._id || value;
  return mongoose.Types.ObjectId.isValid(id) ? String(id) : null;
};

const getAdminIds = async () => {
  try {
    const admins = await User.find({ role: "admin" }).select("_id").lean();
    return admins.map((admin) => admin._id);
  } catch (error) {
    logger.error("Get Admin IDs error", { error: error.message });
    return [];
  }
};

const sendNotifications = async ({
  recipientIds = [],
  actorId,
  type,
  title,
  message,
  taskId = null,
  projectId = null,
  includeActor = false,
}) => {
  try {
    if (!type || !title || !message) {
      logger.warn("Notification skipped: required fields missing", {
        type,
        title,
      });
      return [];
    }

    const actor = getId(actorId);

    const recipients = [
      ...new Set(
        recipientIds
          .map(getId)
          .filter(Boolean)
          .filter((id) => includeActor || id !== actor)
      ),
    ];

    if (recipients.length === 0) {
      return [];
    }

    const existingUsers = await User.find({
      _id: { $in: recipients },
      isActive: true,
    })
      .select("_id")
      .lean();

    const validRecipients = existingUsers.map((user) => String(user._id));

    if (validRecipients.length === 0) {
      return [];
    }

    const notifications = await Notification.insertMany(
      validRecipients.map((recipient) => ({
        recipient,
        actor,
        type,
        title,
        message,
        task: getId(taskId),
        project: getId(projectId),
      }))
    );

    try {
      const io = getIO();

      notifications.forEach((notification) => {
        const notificationData = {
          _id: String(notification._id),
          type: notification.type,
          title: notification.title,
          message: notification.message,
          taskId: getId(notification.task),
          projectId: getId(notification.project),
          createdAt: notification.createdAt,
          isRead: notification.isRead,
        };

        io.to(`user:${notification.recipient}`).emit(
          "notification:new",
          notificationData
        );
      });
    } catch (socketError) {
      logger.error("Socket notification delivery error", {
        error: socketError.message,
      });
    }

    logger.info("Notifications saved and dispatched", {
      type,
      count: notifications.length,
    });

    return notifications;
  } catch (error) {
    logger.error("Notification service error", { error: error.message });
    return [];
  }
};

const sendAnnouncement = async ({ actorId, title, message }) => {
  try {
    const activeUsers = await User.find({ isActive: true })
      .select("_id")
      .lean();

    const recipientIds = activeUsers.map((u) => u._id);

    return await sendNotifications({
      recipientIds,
      actorId,
      type: "ANNOUNCEMENT",
      title,
      message,
      includeActor: true,
    });
  } catch (error) {
    logger.error("Send announcement error", { error: error.message });
    return [];
  }
};

module.exports = {
  sendNotifications,
  sendAnnouncement,
  getAdminIds,
};
