const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    answers: {
      type: [String],
      required: true,
      validate: {
        validator: answers => answers.length === 10 &&
          answers.every(answer => typeof answer === 'string' && answer.trim()),
        message: 'A completed quiz must contain 10 valid answers'
      }
    },

    specializationScores: {
      type: [
        {
          name: {
            type: String,
            required: true
          },
          score: {
            type: Number,
            required: true,
            min: 0
          },
          percentage: {
            type: Number,
            required: true,
            min: 0
          }
        }
      ],
      required: true,
      validate: {
        validator: scores => scores.length > 0,
        message: 'Specialization scores are required'
      }
    },

    recommendedSpecialization: {
      type: String,
      required: true,
      trim: true
    },

    completedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

quizAttemptSchema.index({
  user: 1,
  completedAt: -1
});

const QuizAttempt = mongoose.model(
  'QuizAttempt',
  quizAttemptSchema
);

module.exports = QuizAttempt;
