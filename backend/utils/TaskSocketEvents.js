const { getIO } = require("../config/socket");
const { logger } = require("../config/logger");

// Safely extract MongoDB IDs from populated or unpopulated fields
const getId = (value) => {
  if (!value) return null;
  return String(value._id || value);
};

// Emit task updates to authorized dashboard rooms
exports.emitTaskUpdated = (task, updatedBy) => {
  try {
    const io = getIO();

    const taskData = {
      _id: String(task._id),
      title: task.title,
      project: getId(task.project),
      assignedBy: getId(task.assignedBy),
      assignedTo: getId(task.assignedTo),
      status: task.status,
      progress: task.progress,
      priority: task.priority,
      updatedBy: String(updatedBy),
      updatedAt: new Date().toISOString(),
    };

    io.to("admins").to("task-managers").emit("task:updated", taskData);

    if (taskData.assignedTo) {
      io.to(`user:${taskData.assignedTo}`).emit("task:updated", taskData);
    }

    if (taskData.assignedBy) {
      io.to(`user:${taskData.assignedBy}`).emit("task:updated", taskData);
    }
  } catch (error) {
    logger.error("Socket task update error", { error: error.message });
  }
};

// Notify an employee when a task is assigned
exports.emitTaskAssigned = (task) => {
  try {
    const io = getIO();
    const employeeId = getId(task.assignedTo);
    if (!employeeId) return;

    io.to(`user:${employeeId}`).emit("notification:new", {
      id: `task-assigned-${task._id}`,
      type: "TASK_ASSIGNED",
      title: "New Task Assigned",
      message: `You have been assigned a task: ${task.title}`,
      taskId: String(task._id),
      projectId: getId(task.project),
      createdAt: new Date().toISOString(),
      isRead: false,
    });
  } catch (error) {
    logger.error("Socket assignment notification error", {
      error: error.message,
    });
  }
};

// Notify dashboards when a task is deleted
exports.emitTaskDeleted = (task) => {
  try {
    const io = getIO();

    const taskData = {
      taskId: String(task._id),
      projectId: getId(task.project),
    };

    io.to("admins").to("task-managers").emit("task:deleted", taskData);

    const employeeId = getId(task.assignedTo);
    if (employeeId) {
      io.to(`user:${employeeId}`).emit("task:deleted", taskData);
    }
  } catch (error) {
    logger.error("Socket task deletion error", { error: error.message });
  }
};
