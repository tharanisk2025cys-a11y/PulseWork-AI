const express = require("express");
const router = express.Router();

const {
  getNotifications,
  createAnnouncement,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} = require("../controllers/NotificationController");

const { protect, authorize } = require("../middleware/authMiddleware");

// All notification APIs require login.
router.use(protect);

// Get notification history and unread count.
router.get("/", getNotifications);

// Broadcast common announcement to all active users (Admin & Manager).
router.post(
  "/announcement",
  authorize("admin", "manager"),
  createAnnouncement
);

// Mark all notifications as read.
router.patch("/read-all", markAllNotificationsAsRead);

// Mark one notification as read.
router.patch("/:id/read", markNotificationAsRead);

module.exports = router;
