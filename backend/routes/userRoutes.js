
const express = require("express");
const router = express.Router();

const {
  setupAdmin,
  loginUser,
  logoutUser,
  forgotPassword,
  getCurrentUser,
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
} = require("../controllers/userController");

const { protect, authorize } = require("../middleware/authMiddleware");

// One-time initial Admin setup
router.post("/setup-admin", setupAdmin);

// Login and logout for all roles
router.post("/login", loginUser);
router.post("/logout", logoutUser);

// Password reset
router.post("/forgot-password", forgotPassword);

// Authenticated user profile
router.get("/me", protect, getCurrentUser);

// List users (Admin and Manager)
router.get("/", protect, authorize("admin", "manager"), getAllUsers);

// Only Admin can create, update, and delete Manager and Employee accounts
router.post("/", protect, authorize("admin"), createUser);
router.put("/:id", protect, authorize("admin"), updateUser);
router.delete("/:id", protect, authorize("admin"), deleteUser);

module.exports = router;

