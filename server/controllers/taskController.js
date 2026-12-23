const Task = require("../models/Task");
const { TASK_STATUSES, TASK_PRIORITIES } = require("../constants/task");

// Returns a Date for a valid "YYYY-MM-DD" string, or null if it is invalid.
// The round trip catches impossible dates such as 2026-02-31.
function parseDateOnly(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    return null;
  }

  return date;
}

// Checks status, priority and dueDate when they are provided.
// Returns an error message, or null when everything is valid.
function validateTaskOptions({ status, priority, dueDate }) {
  if (status !== undefined && !TASK_STATUSES.includes(status)) {
    return `Status must be one of: ${TASK_STATUSES.join(", ")}`;
  }

  if (priority !== undefined && !TASK_PRIORITIES.includes(priority)) {
    return `Priority must be one of: ${TASK_PRIORITIES.join(", ")}`;
  }

  // null or an empty string means "no due date"
  if (
    dueDate !== undefined &&
    dueDate !== null &&
    dueDate !== "" &&
    !parseDateOnly(dueDate)
  ) {
    return "Due date must be a valid date in YYYY-MM-DD format";
  }

  return null;
}

// Create a new task
const createTask = async (req, res, next) => {
  try {
    // req.body can be undefined in Express 5 when no body is sent
    const { title, description, status, priority, dueDate } = req.body ?? {};

    // Check whether title is a string and is not empty
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        message: "Task title is required",
      });
    }

    // Check whether description is a string if provided
    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({
        message: "Task description must be a string",
      });
    }

    // Validate status, priority and due date
    const optionError = validateTaskOptions({ status, priority, dueDate });

    if (optionError) {
      return res.status(400).json({ message: optionError });
    }

    // Build the task, adding only the fields that were provided
    const taskData = {
      title: title.trim(),
      user: req.user._id,
    };

    if (description !== undefined) taskData.description = description;
    if (status !== undefined) taskData.status = status;
    if (priority !== undefined) taskData.priority = priority;
    if (dueDate) taskData.dueDate = parseDateOnly(dueDate);

    // Create task and assign it to the logged-in user
    const task = await Task.create(taskData);

    // Send success response
    return res.status(201).json({
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    // Forward unexpected errors to central error middleware
    next(error);
  }
};

// Get all tasks belonging to the logged-in user
const getTasks = async (req, res, next) => {
  try {
    // Find only this user's tasks, newest first
    const tasks = await Task.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    // Send tasks and their count
    return res.status(200).json({
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    // Forward unexpected errors to central error middleware
    next(error);
  }
};

// Update an existing task
const updateTask = async (req, res, next) => {
  try {
    // Get task ID from URL
    const taskId = req.params.id;

    // Get permitted fields from request body
    const { title, description, status, priority, dueDate } = req.body ?? {};

    // Validate title if provided
    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          message: "Task title must be a non-empty string",
        });
      }
    }

    // Validate description if provided
    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({
        message: "Task description must be a string",
      });
    }

    // Validate status, priority and due date if provided
    const optionError = validateTaskOptions({ status, priority, dueDate });

    if (optionError) {
      return res.status(400).json({ message: optionError });
    }

    // Find task by ID
    const task = await Task.findById(taskId);

    // Check existence and ownership
    if (!task || task.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    // Update only fields provided by the client
    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) {
      task.dueDate = dueDate ? parseDateOnly(dueDate) : null;
    }

    // Save updated document
    await task.save();

    // Return updated task
    return res.status(200).json({
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    // Forward unexpected errors to central error middleware
    next(error);
  }
};

// Delete an existing task
const deleteTask = async (req, res, next) => {
  try {
    // Get task ID from URL
    const taskId = req.params.id;

    // Find task by ID
    const task = await Task.findById(taskId);

    // Check existence and ownership
    if (!task || task.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    // Delete the found task
    await task.deleteOne();

    // Return success response
    return res.status(200).json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    // Forward unexpected errors to central error middleware
    next(error);
  }
};

// Export all controller functions
module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
};