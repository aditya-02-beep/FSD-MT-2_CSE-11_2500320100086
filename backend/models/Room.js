const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: {
    type: String,
    required: [true, 'Room number is required.'],
    unique: true,
    trim: true,
    minlength: [1, 'Room number cannot be empty.'],
  },
  roomType: {
    type: String,
    required: [true, 'Room type is required.'],
    enum: {
      values: ['Single', 'Double', 'Deluxe'],
      message: 'Room type must be Single, Double, or Deluxe.',
    },
    trim: true,
  },
  pricePerNight: {
    type: Number,
    required: [true, 'Price per night is required.'],
    min: [0.01, 'Price per night must be greater than zero.'],
    validate: {
      validator: Number.isFinite,
      message: 'Price per night must be a valid number.',
    },
  },
  capacity: {
    type: Number,
    required: [true, 'Capacity is required.'],
    min: [1, 'Capacity must be at least 1.'],
    validate: [
      {
        validator: Number.isInteger,
        message: 'Capacity must be a whole number.',
      },
      {
        validator: Number.isFinite,
        message: 'Capacity must be a valid number.',
      },
    ],
  },
  amenities: {
    type: [
      {
        type: String,
        trim: true,
        minlength: [1, 'Amenity names cannot be empty.'],
      },
    ],
    default: [],
    validate: {
      validator: (amenities) => Array.isArray(amenities),
      message: 'Amenities must be a list of strings.',
    },
  },
  status: {
    type: String,
    enum: {
      values: ['Available', 'Maintenance'],
      message: 'Status must be Available or Maintenance.',
    },
    default: 'Available',
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
});

module.exports = mongoose.model('Room', roomSchema);
