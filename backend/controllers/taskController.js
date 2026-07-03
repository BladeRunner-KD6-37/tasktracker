const Task = require("../models/Task");
const mongoose = require('mongoose');
const TeamTask = require('../models/TeamTask');

// Helper for consistent JSON responses
const sendSuccess = (res, data, status = 200) => {
  return res.status(status).json({ success: true, ...data });
};

const sendError = (res, message, status = 500, details) => {
  const payload = { success: false, message };
  if (details) payload.details = details;
  return res.status(status).json(payload);
};

// @desc    Get all tasks (supports ?status=&priority=&search=&sortBy=)
// @route   GET /api/tasks
const getTasks = async (req, res, next) => {
  try {
    const { status, priority, search, sortBy } = req.query;

    const query = {};
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (search) query.title = { $regex: search, $options: "i" };

    // sortBy examples: "dueDate", "-dueDate", "priority", "-createdAt"
    const sortOption = sortBy || "-createdAt";

    const tasks = await Task.find(query).sort(sortOption);

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single task by ID
// @route   GET /api/tasks/:id
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
const createTask = async (req, res, next) => {
  try {
    const task = await Task.create(req.body);

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing task
// @route   PUT /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true, // return the updated document
      runValidators: true, // enforce schema validation on update
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    data: task,
    });
  } catch (error) {
    next(error);
  }
};

const getMyTasks = async (req, res, next) => {
  try {
    // Assuming tasks may have an 'assignedTo' field referencing the user
    // If not present, return all tasks as a fallback
    const filter = {};
    if (req.user && req.user.userId) {
      // Uncomment the line below if Task schema includes an 'assignedTo' field
      // filter.assignedTo = req.user.userId;
    }
    const tasks = await Task.find(filter);
    return res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getMyTasks
};