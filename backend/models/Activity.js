
const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      default: null,
    },

    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
    },

    action: {
      type: String,
      enum: [
        "USER_REGISTERED",
        "USER_UPDATED",
        "USER_DELETED",
        "PROJECT_CREATED",
        "PROJECT_UPDATED",
        "PROJECT_DELETED",
        "TASK_ASSIGNED",
        "TASK_PROGRESS_UPDATED",
        "TASK_COMPLETED",
        "TASK_STATUS_UPDATED",
        "TASK_DELETED",
      ],
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    previousProgress: {
      type: Number,
      default: null,
    },

    newProgress: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Activity", activitySchema);
