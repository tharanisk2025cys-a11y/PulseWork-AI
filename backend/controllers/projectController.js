const {
  sendNotifications,
  getAdminIds,
} = require("../utils/notificationService");
const Project = require("../models/Project");
const Task = require("../models/Task");
const Activity = require("../models/Activity");
const { logger, logAudit } = require("../config/logger");

// Get all projects (filtered for employees if needed, or all for admin/manager)
exports.getProjects = async (req, res) => {
  try {
    const filter = {};

    if (req.user.role === "employee") {
      const assignedTaskProjectIds = await Task.distinct("project", {
        assignedTo: req.user.id,
      });

      filter.$or = [
        { teamMembers: req.user.id },
        { _id: { $in: assignedTaskProjectIds } },
      ];
    }

    const projects = await Project.find(filter)
      .populate("manager", "name email role department")
      .populate("teamMembers", "name email role department")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      projects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get single project
exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("manager", "name email role department")
      .populate("teamMembers", "name email role department");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Create project (Admin or Manager)
exports.createProject = async (req, res) => {
  try {
    const {
      name,
      description,
      manager,
      teamMembers,
      startDate,
      deadline,
      dueDate,
      priority,
      status,
    } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Project name is required",
      });
    }

    const project = await Project.create({
      name,
      description: description || "",
      manager: manager || req.user.id,
      teamMembers: Array.isArray(teamMembers) ? teamMembers : [],
      startDate: startDate || Date.now(),
      deadline: deadline || dueDate || undefined,
      priority: priority || "Medium",
      status: status || "Planning",
    });

    const populated = await Project.findById(project._id)
      .populate("manager", "name email role department")
      .populate("teamMembers", "name email role department");

    await Activity.create({
      user: req.user.id,
      project: project._id,
      action: "PROJECT_CREATED",
      description: `Created project "${project.name}"`,
    });
    const adminIds = await getAdminIds();

await sendNotifications({
  recipientIds: [
    populated.manager?._id,
    ...(populated.teamMembers || []).map((member) => member._id),
    ...adminIds,
  ],
  actorId: req.user.id,
  type: "PROJECT_CREATED",
  title: "New Project Created",
  message: `A new project "${populated.name}" has been created.`,
  projectId: populated._id,
});


    logAudit({
      action: "PROJECT_CREATED",
      actorId: req.user.id,
      actorRole: req.user.role,
      targetType: "Project",
      targetId: project._id.toString(),
      details: `Created project "${project.name}"`,
      ip: req.ip,
    });

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      project: populated,
    });
  } catch (error) {
    logger.error("Create project error", { error: error.message });
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update project (Admin or Manager)
exports.updateProject = async (req, res) => {
  try {
    const {
      name,
      description,
      manager,
      teamMembers,
      startDate,
      deadline,
      dueDate,
      priority,
      status,
    } = req.body;

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    if (name !== undefined) project.name = name;
    if (description !== undefined) project.description = description;
    if (manager !== undefined && manager !== "") project.manager = manager;
    if (Array.isArray(teamMembers)) project.teamMembers = teamMembers;
    if (startDate !== undefined) project.startDate = startDate;
    if (deadline !== undefined || dueDate !== undefined) {
      project.deadline = deadline || dueDate || null;
    }
    if (priority !== undefined) project.priority = priority;
    if (status !== undefined) project.status = status;

    await project.save();

    const populated = await Project.findById(project._id)
      .populate("manager", "name email role department")
      .populate("teamMembers", "name email role department");

    await Activity.create({
      user: req.user.id,
      project: project._id,
      action: "PROJECT_UPDATED",
      description: `Updated project "${project.name}" (${project.status})`,
    });
    const adminIds = await getAdminIds();

await sendNotifications({
  recipientIds: [
    populated.manager?._id,
    ...(populated.teamMembers || []).map((member) => member._id),
    ...adminIds,
  ],
  actorId: req.user.id,
  type: "PROJECT_UPDATED",
  title: "Project Updated",
  message: `The project "${populated.name}" has been updated.`,
  projectId: populated._id,
});

    logAudit({
      action: "PROJECT_UPDATED",
      actorId: req.user.id,
      actorRole: req.user.role,
      targetType: "Project",
      targetId: project._id.toString(),
      details: `Updated project "${project.name}" (${project.status})`,
      ip: req.ip,
    });

    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project: populated,
    });
  } catch (error) {
    logger.error("Update project error", { error: error.message });
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete project (Admin or Manager)
exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // Identify affected users before deleting the project.
const adminIds = await getAdminIds();

await sendNotifications({
  recipientIds: [
    project.manager,
    ...(project.teamMembers || []),
    ...adminIds,
  ],
  actorId: req.user.id,
  type: "PROJECT_DELETED",
  title: "Project Deleted",
  message: `The project "${project.name}" has been deleted.`,
  projectId: project._id,
});

// Delete project tasks and project.
  await Task.deleteMany({ project: project._id });
  await Project.findByIdAndDelete(project._id);

    await Activity.create({
      user: req.user.id,
      action: "PROJECT_DELETED",
      description: `Deleted project "${project.name}"`,
    });

    logAudit({
      action: "PROJECT_DELETED",
      actorId: req.user.id,
      actorRole: req.user.role,
      targetType: "Project",
      targetId: project._id.toString(),
      details: `Deleted project "${project.name}"`,
      ip: req.ip,
    });

    res.status(200).json({
      success: true,
      message: "Project and its tasks deleted successfully",
    });
  } catch (error) {
    logger.error("Delete project error", { error: error.message });
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
