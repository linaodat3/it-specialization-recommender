
const mongoose = require('mongoose');
const Task = require('../models/Task');
const Specialization = require('../models/Specialization');

// @desc    Get tasks for the logged-in user
// @route   GET /api/tasks?specializationId=...
const getTasks = async (req, res) => {
  try {
    const { specializationId } = req.query;

    const filter = {
      user: req.userId
    };

    if (specializationId) {
      if (!mongoose.isValidObjectId(specializationId)) {
        return res.status(400).json({
          message: 'Invalid specialization ID'
        });
      }

      filter.specialization = specializationId;
    }

    const tasks = await Task.find(filter)
      .populate('specialization', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: tasks.length,
      tasks
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch tasks'
    });
  }
};

// @desc    Get a single task
// @route   GET /api/tasks/:id
const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid task ID'
      });
    }

    const task = await Task.findOne({
      _id: id,
      user: req.userId
    }).populate('specialization', 'name');

    if (!task) {
      return res.status(404).json({
        message: 'Task not found'
      });
    }

    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch task'
    });
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      priority,
      status,
      dueDate,
      specializationId
    } = req.body;

    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({
        message: 'Task title is required'
      });
    }

    if (!specializationId ||
        !mongoose.isValidObjectId(specializationId)) {
      return res.status(400).json({
        message: 'A valid specialization ID is required'
      });
    }

    const specialization = await Specialization.findById(
      specializationId
    );

    if (!specialization) {
      return res.status(404).json({
        message: 'Specialization not found'
      });
    }

    const task = await Task.create({
      title: title.trim(),
      description,
      priority,
      status,
      dueDate: dueDate || null,
      user: req.userId,
      specialization: specialization._id
    });

    res.status(201).json({
      message: 'Task created successfully',
      task
    });
  } catch (error) {
    if (error.name === 'ValidationError' ||
        error.name === 'CastError') {
      return res.status(400).json({
        message: error.message
      });
    }

    res.status(500).json({
      message: 'Failed to create task'
    });
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid task ID'
      });
    }

    const allowedFields = [
      'title',
      'description',
      'priority',
      'status',
      'dueDate'
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: 'No valid fields provided for update'
      });
    }

    if (
      Object.prototype.hasOwnProperty.call(updates, 'title') &&
      (typeof updates.title !== 'string' || !updates.title.trim())
    ) {
      return res.status(400).json({
        message: 'Task title cannot be empty'
      });
    }

    if (typeof updates.title === 'string') {
      updates.title = updates.title.trim();
    }

    const task = await Task.findOneAndUpdate(
      {
        _id: id,
        user: req.userId
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    ).populate('specialization', 'name');

    if (!task) {
      return res.status(404).json({
        message: 'Task not found'
      });
    }

    res.status(200).json({
      message: 'Task updated successfully',
      task
    });
  } catch (error) {
    if (error.name === 'ValidationError' ||
        error.name === 'CastError') {
      return res.status(400).json({
        message: error.message
      });
    }

    res.status(500).json({
      message: 'Failed to update task'
    });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid task ID'
      });
    }

    const task = await Task.findOneAndDelete({
      _id: id,
      user: req.userId
    });

    if (!task) {
      return res.status(404).json({
        message: 'Task not found'
      });
    }

    res.status(200).json({
      message: 'Task deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to delete task'
    });
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};
