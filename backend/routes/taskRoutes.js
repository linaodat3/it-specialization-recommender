const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
} = require('../controllers/taskController');

// Protect all task routes
router.use(protect);

// Task CRUD routes
router.get('/', getTasks);
router.get('/:id', getTaskById);
router.post('/', createTask);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
