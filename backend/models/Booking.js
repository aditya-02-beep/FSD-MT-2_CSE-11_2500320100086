const mongoose = require('mongoose');

// Reference the existing customer and room records rather than duplicating them.
const bookingSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: [true, 'Customer is required.'],
  },
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: [true, 'Room is required.'],
  },
  checkInDate: {
    type: Date,
    required: [true, 'Check-in date is required.'],
    validate: {
      validator: (date) => Number.isFinite(date.getTime()),
      message: 'Enter a valid check-in date.',
    },
  },
  checkOutDate: {
    type: Date,
    required: [true, 'Check-out date is required.'],
    validate: [
      {
        validator: (date) => Number.isFinite(date.getTime()),
        message: 'Enter a valid check-out date.',
      },
      {
        validator() {
          return !this.checkInDate || this.checkOutDate > this.checkInDate;
        },
        message: 'Check-out date must be after check-in date.',
      },
    ],
  },
  numberOfGuests: {
    type: Number,
    required: [true, 'Number of guests is required.'],
    min: [1, 'Number of guests must be at least 1.'],
    validate: {
      validator: Number.isInteger,
      message: 'Number of guests must be a whole number.',
    },
  },
  totalAmount: {
    type: Number,
    required: [true, 'Total amount is required.'],
    min: [0, 'Total amount cannot be negative.'],
  },
  bookingStatus: {
    type: String,
    enum: {
      values: ['Confirmed', 'Cancelled'],
      message: 'Booking status must be Confirmed or Cancelled.',
    },
    default: 'Confirmed',
  },
  bookingDate: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
});

module.exports = mongoose.model('Booking', bookingSchema);
