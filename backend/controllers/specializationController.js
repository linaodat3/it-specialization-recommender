
const mongoose = require('mongoose');
const Specialization = require('../models/Specialization');

// GET: Get all specializations
const getAllSpecializations = async (req, res) => {
    try {
        const specializations = await Specialization.find();

        res.status(200).json(specializations);
    } catch (error) {
        console.error('Fetch specializations error:', error);

        res.status(500).json({
            message: "Failed to fetch specializations"
        });
    }
};

// GET: Get specialization by ID
const getSpecializationById = async (req, res) => {
    try {
        const id = req.params.id;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid specialization ID"
            });
        }

        const specialization = await Specialization.findById(id);

        if (!specialization) {
            return res.status(404).json({
                message: "Specialization not found"
            });
        }

        res.status(200).json(specialization);
    } catch (error) {
        console.error('Fetch specialization error:', error);

        res.status(500).json({
            message: "Failed to fetch specialization"
        });
    }
};

// POST: Create a new specialization
const createSpecialization = async (req, res) => {
    try {
        const { name, skills } = req.body;

        if (!name || !Array.isArray(skills) || skills.length === 0) {
            return res.status(400).json({
                message: "Name and at least one skill are required"
            });
        }

        const newSpecialization = await Specialization.create({
            name,
            skills
        });

        res.status(201).json({
            message: "Specialization added successfully",
            data: newSpecialization
        });

    } catch (error) {

        // Handle duplicate specialization name
        if (error.code === 11000) {
            return res.status(409).json({
                message: "This specialization already exists"
            });
        }

        // Handle validation errors
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: error.message
            });
        }

        console.error('Create specialization error:', error);

        res.status(500).json({
            message: "Failed to create specialization"
        });
    }
};

// PUT: Update a specialization
const updateSpecialization = async (req, res) => {
    try {
        const id = req.params.id;
        const { name, skills } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid specialization ID"
            });
        }

        if (!name || !Array.isArray(skills) || skills.length === 0) {
            return res.status(400).json({
                message: "Name and skills are required"
            });
        }

        const updatedSpecialization = await Specialization.findByIdAndUpdate(
            id,
            { name, skills },
            { new: true, runValidators: true }
        );

        if (!updatedSpecialization) {
            return res.status(404).json({
                message: "Specialization not found"
            });
        }

        res.status(200).json({
            message: "Specialization updated successfully",
            data: updatedSpecialization
        });

    } catch (error) {
        console.error('Update specialization error:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "This specialization name already exists"
            });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: error.message
            });
        }

        res.status(500).json({
            message: "Failed to update specialization"
        });
    }
};

// DELETE: Delete a specialization
const deleteSpecialization = async (req, res) => {
    try {
        const id = req.params.id;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid specialization ID"
            });
        }

        const deletedSpecialization = await Specialization.findByIdAndDelete(id);

        if (!deletedSpecialization) {
            return res.status(404).json({
                message: "Specialization not found"
            });
        }

        res.status(200).json({
            message: "Specialization deleted successfully",
            data: deletedSpecialization
        });

    } catch (error) {
        console.error('Delete specialization error:', error);

        res.status(500).json({
            message: "Failed to delete specialization"
        });
    }
};

module.exports = {
    getAllSpecializations,
    getSpecializationById,
    createSpecialization,
    updateSpecialization,
    deleteSpecialization
};
