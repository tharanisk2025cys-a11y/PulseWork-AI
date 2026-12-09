const express = require("express");
const router = express.Router();

const { getDashboardAnalytics } = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.get(
  "/dashboard",
  protect,
  authorize("admin", "manager"),
  getDashboardAnalytics
);

module.exports = router;
