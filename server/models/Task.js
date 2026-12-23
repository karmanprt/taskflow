const mongoose = require("mongoose");
const { TASK_STATUSES, TASK_PRIORITIES } = require("../constants/task");

const taskSchema = new mongoose.Schema(
  {
    // The user who owns this task
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Task title
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // Optional task description
    description: {
      type: String,
      trim: true,
    },

    // Where the task is in its life cycle
    status: {
      type: String,
      enum: TASK_STATUSES,
      default: "todo",
    },

    // How important the task is
    priority: {
      type: String,
      enum: TASK_PRIORITIES,
      default: "medium",
    },

    // Optional due date (date only, stored at midnight UTC)
    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    // Automatically creates createdAt and updatedAt
    timestamps: true,
  },
);

module.exports = mongoose.model("Task", taskSchema);