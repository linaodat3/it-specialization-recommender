const mongoose = require('mongoose');

const specializationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
},
    skills: {
        type: [String],
        default: []
    }
});

const Specialization = mongoose.model(
    'Specialization',
    specializationSchema
);

module.exports = Specialization;