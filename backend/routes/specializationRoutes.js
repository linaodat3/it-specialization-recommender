
const express = require('express');
const router = express.Router();

const {
  getAllSpecializations,
  getSpecializationById,
  createSpecialization,
  updateSpecialization,
  deleteSpecialization
} = require('../controllers/specializationController');

const protect = require('../middleware/authMiddleware');

// Public routes
router.get('/', getAllSpecializations);
router.get('/:id', getSpecializationById);

// Protected routes
router.post('/', protect, createSpecialization);
router.put('/:id', protect, updateSpecialization);
router.delete('/:id', protect, deleteSpecialization);

module.exports = router;
