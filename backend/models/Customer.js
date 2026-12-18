const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: [true, 'Customer name is required.'],
    trim: true,
    minlength: [1, 'Customer name cannot be empty.'],
  },
  email: {
    type: String,
    required: [true, 'Email is required.'],
    unique: true,
    // Normalize email values so casing does not create separate accounts.
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.'],
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required.'],
    match: [/^\d{10}$/, 'Phone number must contain exactly 10 digits.'],
  },
  address: {
    type: String,
    required: [true, 'Address is required.'],
    trim: true,
    minlength: [1, 'Address cannot be empty.'],
  },
  idProofType: {
    type: String,
    required: [true, 'ID proof type is required.'],
    enum: {
      values: ['Aadhaar', 'Passport', 'Driving Licence'],
      message: 'ID proof type must be Aadhaar, Passport, or Driving Licence.',
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
});

module.exports = mongoose.model('Customer', customerSchema);
