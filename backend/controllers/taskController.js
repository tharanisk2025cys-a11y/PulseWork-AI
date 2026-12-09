
const {
  sendNotifications,
  getAdminIds,
} = require("../utils/notificationService");

const {
  emitTaskUpdated,
  emitTaskDeleted,
} = require("../utils/TaskSocketEvents");

const Task = require("../models/Task");
const Project = require("../models/Project");
const Activity = require("../models/Activity");
const cloudinary = require("../config/cloudinary");
const { logger } = require("../config/logger");

// ======================================
// HELPER: EXTRACT MONGODB ID
// ======================================

const getId = (value) => {
  if (!value) return null;
  return String(value._id || value);
};

// ======================================
// CLOUDINARY HELPERS
// ======================================

const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const isImage = file.mimetype.startsWith("image/");
    const resourceType = isImage ? "image" : "raw";

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "pulseworks/tasks",
        resource_type: resourceType,
        use_filename: true,
        unique_filename: true,
      },
      (error, result) => {
        if (error) return reject(error);

        resolve({
          originalName: file.originalname,
          url: result.secure_url,
          publicId: result.public_id,
          resourceType: result.resource_type,
          format: result.format || "",
          size: result.bytes,
        });
      }
    );

    uploadStream.end(file.buffer);
  });
};

const deleteFromCloudinary = (attachment) => {
  return cloudinary.uploader.destroy(attachment.publicId, {
    resource_type: attachment.resourceType,
  });
};

// ======================================
// GET ALL TASKS
// ======================================

exports.getTasks = async (req, res) => {
  try {
    const filter = {};

    if (req.user.role === "employee") {
      filter.assignedTo = req.user.id;
    }

    if (req.query.project) {
      filter.project = req.query.project;
    }

    if (req.query.status && req.query.status !== "All") {
      filter.status = req.query.status;
    }

    const tasks = await Task.find(filter)
      .populate("project", "name status")
      .populate("assignedBy", "name email role")
      .populate("assignedTo", "name email role department")
      .populate("updates.updatedBy", "name role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      tasks,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ======================================
// CREATE AND ASSIGN TASK
// ======================================

exports.createTask = async (req, res) => {
  const uploadedFiles = [];

  try {
    const {
      title,
      description,
      project,
      assignedTo,
      priority,
      status,
      dueDate,
      startDate,
    } = req.body;

    if (!title || !project || !assignedTo || !dueDate) {
      return res.status(400).json({
        success: false,
        message:
          "Title, project, assigned employee, and due date are required",
      });
    }

    const projectDoc = await Project.findById(project);

    if (!projectDoc) {
      return res.status(404).json({
        success: false,
        message: "Selected project does not exist",
      });
    }

    // Upload attachments
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const uploadedFile = await uploadToCloudinary(file);
        uploadedFiles.push(uploadedFile);
      }
    }

    const initialStatus = status || "Pending";
    const initialProgress =
      initialStatus === "Completed" ? 100 : 0;

    const task = await Task.create({
      title,
      description: description || "",
      project,
      assignedBy: req.user.id,
      assignedTo,
      priority: priority || "Medium",
      status: initialStatus,
      progress: initialProgress,
      startDate: startDate || Date.now(),
      dueDate,
      completedAt:
        initialStatus === "Completed" ? new Date() : null,
      attachments: uploadedFiles,
    });

    // Add employee to project team
    await Project.findByIdAndUpdate(project, {
      $addToSet: { teamMembers: assignedTo },
    });

    const populated = await Task.findById(task._id)
      .populate("project", "name status")
      .populate("assignedBy", "name email role")
      .populate("assignedTo", "name email role department");

    // Save activity
    await Activity.create({
      user: req.user.id,
      task: task._id,
      project,
      action: "TASK_ASSIGNED",
      description: `Assigned task "${task.title}" to ${
        populated.assignedTo?.name || "employee"
      }`,
    });

    // Real-time dashboard updates
    emitTaskUpdated(populated, req.user.id);

    // Notify ONLY the specific assigned employee (persisted in MongoDB + real-time Socket.IO)
    await sendNotifications({
      recipientIds: [populated.assignedTo?._id],
      actorId: req.user.id,
      type: "TASK_ASSIGNED",
      title: "New Task Assigned",
      message: `You have been assigned a new task: "${populated.title}".`,
      taskId: populated._id,
      projectId: projectDoc._id,
    });

    logger.info("Task created and assigned", {
      taskId: populated._id.toString(),
      assignedBy: req.user.id,
      assignedTo: getId(populated.assignedTo),
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      task: populated,
    });
  } catch (error) {
    await Promise.allSettled(
      uploadedFiles.map((file) => deleteFromCloudinary(file))
    );

    logger.error("Create task error", { error: error.message });

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create task",
    });
  }
};

// ======================================
// UPDATE TASK DETAILS AND ATTACHMENTS
// ======================================

exports.updateTask = async (req, res) => {
  const newlyUploadedFiles = [];

  try {
    const {
      title,
      description,
      project,
      assignedTo,
      priority,
      status,
      progress,
      dueDate,
      removeAttachments,
    } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Parse attachment removal data
    let removeIds = [];

    if (removeAttachments) {
      try {
        removeIds =
          typeof removeAttachments === "string"
            ? JSON.parse(removeAttachments)
            : removeAttachments;

        if (!Array.isArray(removeIds)) {
          return res.status(400).json({
            success: false,
            message: "Invalid attachment removal data",
          });
        }
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid attachment removal data",
        });
      }
    }

    // Store previous values
    const previousProgress = task.progress;
    const previousStatus = task.status;
    const previousAssignedTo = getId(task.assignedTo);

    // Upload new attachments
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const uploadedFile = await uploadToCloudinary(file);
        newlyUploadedFiles.push(uploadedFile);
      }
    }

    const attachmentsToDelete = task.attachments.filter(
      (attachment) => removeIds.includes(attachment.publicId)
    );

    // Update task fields
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (project !== undefined) task.project = project;
    if (assignedTo !== undefined) task.assignedTo = assignedTo;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (status !== undefined) task.status = status;

    if (progress !== undefined) {
      const numericProgress = Number(progress);

      if (
        !Number.isFinite(numericProgress) ||
        numericProgress < 0 ||
        numericProgress > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Progress must be between 0 and 100",
        });
      }

      task.progress = numericProgress;
    }

    // Handle completion
    if (task.status === "Completed") {
      task.progress = 100;

      if (!task.completedAt) {
        task.completedAt = new Date();
      }
    } else if (status !== undefined) {
      task.completedAt = null;
    }

    // Update attachments
    task.attachments = task.attachments.filter(
      (attachment) => !removeIds.includes(attachment.publicId)
    );

    task.attachments.push(...newlyUploadedFiles);

    await task.save();

    // Add assigned employee to project team
    if (assignedTo !== undefined || project !== undefined) {
      await Project.findByIdAndUpdate(task.project, {
        $addToSet: { teamMembers: task.assignedTo },
      });
    }

    // Delete removed Cloudinary attachments
    const deletionResults = await Promise.allSettled(
      attachmentsToDelete.map((attachment) =>
        deleteFromCloudinary(attachment)
      )
    );

    deletionResults.forEach((result) => {
      if (result.status === "rejected") {
        console.error(
          "Cloudinary attachment deletion failed:",
          result.reason
        );
      }
    });

    // Populate updated task
    const populated = await Task.findById(task._id)
      .populate("project", "name status")
      .populate("assignedBy", "name email role")
      .populate("assignedTo", "name email role department")
      .populate("updates.updatedBy", "name role");

    // Save activity when progress or status changes
    if (
      previousStatus !== task.status ||
      previousProgress !== task.progress
    ) {
      await Activity.create({
        user: req.user.id,
        task: task._id,
        project: task.project,
        action:
          task.status === "Completed"
            ? "TASK_COMPLETED"
            : "TASK_STATUS_UPDATED",
        description: `Updated task "${task.title}" to ${task.status} (${task.progress}%)`,
        previousProgress,
        newProgress: task.progress,
      });
    }

    // Real-time dashboard refresh
    emitTaskUpdated(populated, req.user.id);

    const currentAssignedTo = getId(populated.assignedTo);
    const wasReassigned = previousAssignedTo !== currentAssignedTo;

    // Notify the specific assigned employee
    if (wasReassigned) {
      await sendNotifications({
        recipientIds: [populated.assignedTo?._id],
        actorId: req.user.id,
        type: "TASK_REASSIGNED",
        title: "Task Assigned to You",
        message: `The task "${populated.title}" has been assigned to you.`,
        taskId: populated._id,
        projectId: task.project,
      });
    } else {
      await sendNotifications({
        recipientIds: [populated.assignedTo?._id],
        actorId: req.user.id,
        type: "TASK_UPDATED",
        title: "Task Updated",
        message: `Your task "${populated.title}" has been updated.`,
        taskId: populated._id,
        projectId: task.project,
      });
    }

    logger.info("Task updated", {
      taskId: populated._id.toString(),
      updatedBy: req.user.id,
      wasReassigned,
    });

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task: populated,
    });
  } catch (error) {
    await Promise.allSettled(
      newlyUploadedFiles.map((file) => deleteFromCloudinary(file))
    );

    logger.error("Update task error", { error: error.message });

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update task",
    });
  }
};

// ======================================
// EMPLOYEE / MANAGER / ADMIN PROGRESS UPDATE
// ======================================

exports.updateTaskProgress = async (req, res) => {
  try {
    const { status, progress, message, employeeUpdate } = req.body;

    const updateMessage = (
      message ?? employeeUpdate ?? ""
    ).trim();

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Employees can update only their own assigned tasks
    if (
      req.user.role === "employee" &&
      getId(task.assignedTo) !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only update tasks assigned to you",
      });
    }

    const previousProgress = task.progress;

    const nextStatus = status || task.status;

    let nextProgress =
      progress !== undefined
        ? Number(progress)
        : task.progress;

    if (
      !Number.isFinite(nextProgress) ||
      nextProgress < 0 ||
      nextProgress > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Progress must be between 0 and 100",
      });
    }

    if (nextStatus === "Completed") {
      nextProgress = 100;
      task.completedAt = new Date();
    } else if (status !== undefined) {
      task.completedAt = null;
    }

    task.status = nextStatus;
    task.progress = nextProgress;

    if (updateMessage) {
      task.employeeUpdate = updateMessage;

      task.updates.push({
        message: updateMessage,
        progress: task.progress,
        status: task.status,
        updatedBy: req.user.id,
      });
    }

    await task.save();

    const populated = await Task.findById(task._id)
      .populate("project", "name status")
      .populate("assignedBy", "name email role")
      .populate("assignedTo", "name email role department")
      .populate("updates.updatedBy", "name role");

    await Activity.create({
      user: req.user.id,
      task: task._id,
      project: task.project,
      action:
        task.status === "Completed"
          ? "TASK_COMPLETED"
          : "TASK_PROGRESS_UPDATED",
      description: `Task "${task.title}" updated to ${task.status} (${task.progress}%)`,
      previousProgress,
      newProgress: task.progress,
    });

    // Real-time dashboard update
    emitTaskUpdated(populated, req.user.id);

    // Find project manager
    const projectDoc = await Project.findById(task.project)
      .select("manager");

    const adminIds = await getAdminIds();

    let recipientIds = [];

    if (req.user.role === "employee") {
      // Employee update: notify Manager and Admins
      recipientIds = [
        projectDoc?.manager,
        ...adminIds,
      ];
    } else {
      // Manager/Admin update: notify affected Employee
      recipientIds = [
        populated.assignedTo?._id,
      ];
    }

    await sendNotifications({
      recipientIds,
      actorId: req.user.id,
      type:
        task.status === "Completed"
          ? "TASK_COMPLETED"
          : "TASK_PROGRESS_UPDATED",
      title:
        task.status === "Completed"
          ? "Task Completed"
          : "Task Progress Updated",
      message: `"${task.title}" was updated to ${task.progress}% (${task.status}).`,
      taskId: task._id,
      projectId: task.project,
    });

    logger.info("Task progress updated", {
      taskId: task._id.toString(),
      updatedBy: req.user.id,
      status: task.status,
      progress: task.progress,
    });

    return res.status(200).json({
      success: true,
      message: "Task progress updated successfully",
      task: populated,
    });
  } catch (error) {
    logger.error("Update task progress error", { error: error.message });

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update task progress",
    });
  }
};

// ======================================
// DELETE TASK AND CLOUDINARY ATTACHMENTS
// ======================================

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Get project manager before deleting the task
    const projectDoc = await Project.findById(task.project)
      .select("manager");

    // Get Admin users
    const adminIds = await getAdminIds();

    // Delete task from MongoDB
    await Task.findByIdAndDelete(req.params.id);

    // Delete associated Cloudinary files
    const deletionResults = await Promise.allSettled(
      (task.attachments || []).map((attachment) =>
        deleteFromCloudinary(attachment)
      )
    );

    deletionResults.forEach((result) => {
      if (result.status === "rejected") {
        console.error(
          "Cloudinary file deletion failed:",
          result.reason
        );
      }
    });

    // Save deletion activity
    await Activity.create({
      user: req.user.id,
      project: task.project,
      action: "TASK_DELETED",
      description: `Deleted task "${task.title}"`,
    });

    // Real-time dashboard deletion
    emitTaskDeleted(task);

    // Notify affected users
    await sendNotifications({
      recipientIds: [
        task.assignedTo,
        task.assignedBy,
        projectDoc?.manager,
        ...adminIds,
      ],
      actorId: req.user.id,
      type: "TASK_DELETED",
      title: "Task Deleted",
      message: `The task "${task.title}" has been deleted.`,
      taskId: task._id,
      projectId: task.project,
    });

    logger.info("Task deleted", {
      taskId: req.params.id,
      deletedBy: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Task and its attachments deleted successfully",
    });
  } catch (error) {
    logger.error("Delete task error", { error: error.message });

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete task",
    });
  }
};
