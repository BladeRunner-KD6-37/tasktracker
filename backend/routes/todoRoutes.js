const express = require('express');
const router = express.Router();
const Todo = require('../models/Todo');
const requireAuth = require('../middleware/requireAuth');

// Apply requireAuth middleware to lock down all todo endpoints
router.use(requireAuth);

// GET /api/todos - Get all todos for the logged-in user
router.get('/', async (req, res, next) => {
  try {
    const todos = await Todo.find({ owner: req.user.userId }).sort('-createdAt');
    return res.status(200).json(todos);
  } catch (error) {
    return next(error);
  }
});

// POST /api/todos - Create a new todo
router.post('/', async (req, res, next) => {
  try {
    const { title, description, dueDate } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }
    const todo = await Todo.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      dueDate,
      owner: req.user.userId,
      status: 'pending',
    });
    return res.status(201).json(todo);
  } catch (error) {
    return next(error);
  }
});

// PATCH & PUT /api/todos/:id - Update todo status / details
const handleUpdate = async (req, res, next) => {
  try {
    const { title, description, completed, status, dueDate } = req.body;
    const updateData = {};

    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (dueDate !== undefined) updateData.dueDate = dueDate;

    // Handle standard status update or frontend completed boolean mapping
    if (status !== undefined) {
      updateData.status = status;
    } else if (completed !== undefined) {
      updateData.status = completed ? 'completed' : 'pending';
    }

    const todo = await Todo.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.userId },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    return res.status(200).json(todo);
  } catch (error) {
    return next(error);
  }
};

router.patch('/:id', handleUpdate);
router.put('/:id', handleUpdate);

// DELETE /api/todos/:id - Delete a todo
router.delete('/:id', async (req, res, next) => {
  try {
    const todo = await Todo.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.userId,
    });

    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    return res.status(200).json({ message: 'Todo deleted successfully', id: req.params.id });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
