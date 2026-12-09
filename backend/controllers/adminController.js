const User = require("../models/User");
const Project = require("../models/Project");
const Task = require("../models/Task");
const Activity = require("../models/Activity");

// Organization-wide dashboard analytics (Admin & Manager)
exports.getDashboardAnalytics = async (req, res) => {
  try {
    const now = new Date();

    const [
      totalEmployees,
      totalManagers,
      totalAdmins,
      totalProjects,
      activeProjects,
      completedProjects,
      totalTasks,
      completedTasks,
      inProgressTasks,
      pendingTasks,
      underReviewTasks,
      overdueTasks,
      recentActivities,
    ] = await Promise.all([
      User.countDocuments({ role: "employee" }),
      User.countDocuments({ role: "manager" }),
      User.countDocuments({ role: "admin" }),
      Project.countDocuments(),
      Project.countDocuments({ status: { $in: ["Planning", "In Progress"] } }),
      Project.countDocuments({ status: "Completed" }),
      Task.countDocuments(),
      Task.countDocuments({ status: "Completed" }),
      Task.countDocuments({ status: "In Progress" }),
      Task.countDocuments({ status: "Pending" }),
      Task.countDocuments({ status: "Under Review" }),
      Task.countDocuments({
        status: { $ne: "Completed" },
        dueDate: { $lt: now },
      }),
      Activity.find()
        .populate("user", "name role")
        .populate("project", "name")
        .populate("task", "title")
        .sort({ createdAt: -1 })
        .limit(10),
    ]);

    res.status(200).json({
      success: true,
      analytics: {
        counts: {
          totalEmployees,
          totalManagers,
          totalAdmins,
          totalProjects,
          activeProjects,
          completedProjects,
          totalTasks,
        },
        taskStats: {
          completed: completedTasks,
          inProgress: inProgressTasks,
          pending: pendingTasks,
          underReview: underReviewTasks,
          overdue: overdueTasks,
        },
        recentActivities,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
