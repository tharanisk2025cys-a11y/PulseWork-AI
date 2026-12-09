
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },

    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium",
    },

    status: {
      type: String,
      enum: ["Pending", "In Progress", "Under Review", "Completed"],
      default: "Pending",
    },

    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    employeeUpdate: {
      type: String,
      default: "",
    },

    updates: [
      {
        message: { type: String, required: true },
        progress: { type: Number, min: 0, max: 100, default: 0 },
        status: {
          type: String,
          enum: ["Pending", "In Progress", "Under Review", "Completed"],
        },
        updatedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    // NEW: Task attachments stored in Cloudinary
    attachments: [
      {
        originalName: {
          type: String,
          required: true,
        },

        url: {
          type: String,
          required: true,
        },

        publicId: {
          type: String,
          required: true,
        },

        resourceType: {
          type: String,
          default: "raw",
        },

        format: {
          type: String,
          default: "",
        },

        size: {
          type: Number,
          default: 0,
        },

        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    startDate: {
      type: Date,
      default: Date.now,
    },

    dueDate: {
      type: Date,
      required: true,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Task", taskSchema);
