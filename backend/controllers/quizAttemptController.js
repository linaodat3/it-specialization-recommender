const QuizAttempt = require('../models/QuizAttempt');

// @desc    Save a completed quiz attempt
// @route   POST /api/quiz-attempts
const createQuizAttempt = async (req, res) => {
  try {
    const {
      answers,
      specializationScores,
      recommendedSpecialization
    } = req.body;

    // Validate answers
    if (
      !Array.isArray(answers) ||
      answers.length !== 10 ||
      !answers.every(
        answer => typeof answer === 'string' && answer.trim()
      )
    ) {
      return res.status(400).json({
        message: 'The quiz must contain exactly 10 valid answers'
      });
    }

    // Validate specialization scores
    if (
      !Array.isArray(specializationScores) ||
      specializationScores.length === 0
    ) {
      return res.status(400).json({
        message: 'Specialization scores are required'
      });
    }

    const validScores = specializationScores.every(score =>
      score &&
      typeof score.name === 'string' &&
      score.name.trim() &&
      Number.isFinite(score.score) &&
      score.score >= 0 &&
      Number.isFinite(score.percentage) &&
      score.percentage >= 0 &&
      score.percentage <= 100
    );

    if (!validScores) {
      return res.status(400).json({
        message: 'Invalid specialization scores'
      });
    }

    // Validate recommendation
    if (
      typeof recommendedSpecialization !== 'string' ||
      !specializationScores.some(
        score => score.name === recommendedSpecialization
      )
    ) {
      return res.status(400).json({
        message: 'Invalid recommended specialization'
      });
    }

    // Save attempt for the authenticated user
    const attempt = await QuizAttempt.create({
      user: req.userId,
      answers,
      specializationScores,
      recommendedSpecialization
    });

    res.status(201).json({
      message: 'Quiz attempt saved successfully',
      attempt
    });

  } catch (error) {
    console.error('Create quiz attempt error:', error);

    if (
      error.name === 'ValidationError' ||
      error.name === 'CastError'
    ) {
      return res.status(400).json({
        message: error.message
      });
    }

    res.status(500).json({
      message: 'Failed to save quiz attempt'
    });
  }
};

// @desc    Get all quiz attempts for the logged-in user
// @route   GET /api/quiz-attempts
const getQuizAttempts = async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({
      user: req.userId
    })
      .sort({ completedAt: -1 })
      .lean();

    res.status(200).json({
      count: attempts.length,
      attempts
    });

  } catch (error) {
    console.error('Get quiz attempts error:', error);

    res.status(500).json({
      message: 'Failed to fetch quiz attempts'
    });
  }
};

module.exports = {
  createQuizAttempt,
  getQuizAttempts
};
