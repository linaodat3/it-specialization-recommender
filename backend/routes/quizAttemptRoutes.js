const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
  createQuizAttempt,
  getQuizAttempts
} = require('../controllers/quizAttemptController');

// Protect all quiz attempt routes
router.use(protect);

// Quiz attempt routes
router.post('/', createQuizAttempt);
router.get('/', getQuizAttempts);

module.exports = router;
