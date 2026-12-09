const express = require("express");
const router = express.Router();
const upload=require("../middleware/upload");

const {
  getTasks,
  createTask,
  updateTask,
  updateTaskProgress,
  deleteTask,
} = require("../controllers/taskController");

const { protect, authorize } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/", getTasks);
router.post(
  "/",
  authorize("admin", "manager"),
  upload.array("attachments", 5),
  createTask
);
router.put("/:id", authorize("admin", "manager"),upload.array("attachments",5), updateTask);
router.patch("/:id/progress", updateTaskProgress);
router.delete("/:id", authorize("admin", "manager"), deleteTask);

module.exports = router;
