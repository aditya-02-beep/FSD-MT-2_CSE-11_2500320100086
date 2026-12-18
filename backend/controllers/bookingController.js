const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Customer = require('../models/Customer');
const Room = require('../models/Room');

const populatedBooking = (query) => query
  .populate('customerId', 'customerName email phone')
  .populate('roomId', 'roomNumber roomType pricePerNight capacity status');

function sendBookingError(error, res) {
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    const message = error.name === 'ValidationError'
      ? Object.values(error.errors).map((item) => item.message).join(' ')
      : `Invalid value for ${error.path}.`;
    return res.status(400).json({ success: false, message, data: null });
  }

  if (
    error.name === 'MongooseServerSelectionError' ||
    error.name === 'MongoNetworkError' ||
    error.name === 'MongoServerError'
  ) {
    console.error('Booking database error:', error.message);
    return res.status(503).json({
      success: false,
      message: 'The database is currently unavailable. Please try again later.',
      data: null,
    });
  }

  console.error('Booking request error:', error);
  return res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred.',
    data: null,
  });
}

async function createBooking(req, res) {
  try {
    const { customerId, roomId, checkInDate, checkOutDate, numberOfGuests } = req.body;

    if (!mongoose.isValidObjectId(customerId) || !mongoose.isValidObjectId(roomId)) {
      return res.status(400).json({
        success: false,
        message: 'A valid customer ID and room ID are required.',
        data: null,
      });
    }

    const [customer, room] = await Promise.all([
      Customer.findById(customerId),
      Room.findById(roomId),
    ]);

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found.', data: null });
    }
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found.', data: null });
    }
    if (room.status === 'Maintenance') {
      return res.status(409).json({ success: false, message: 'This room is under maintenance.', data: null });
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    if (!Number.isFinite(checkIn.getTime()) || !Number.isFinite(checkOut.getTime())) {
      return res.status(400).json({ success: false, message: 'Enter valid check-in and check-out dates.', data: null });
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const normalizedCheckIn = normalizedDate(checkIn);
    if (normalizedCheckIn < today) {
      return res.status(400).json({ success: false, message: 'Check-in date cannot be in the past.', data: null });
    }
    const normalizedCheckOut = normalizedDate(checkOut);
    if (normalizedCheckOut <= normalizedCheckIn) {
      return res.status(400).json({ success: false, message: 'Check-out date must be after check-in date.', data: null });
    }

    const guests = Number(numberOfGuests);
    if (!Number.isInteger(guests) || guests < 1) {
      return res.status(400).json({ success: false, message: 'Number of guests must be a whole number of at least 1.', data: null });
    }
    if (typeof room.capacity === 'number' && guests > room.capacity) {
      return res.status(400).json({ success: false, message: `This room can accommodate up to ${room.capacity} guests.`, data: null });
    }

    const overlappingBooking = await Booking.findOne({
      roomId,
      bookingStatus: 'Confirmed',
      checkInDate: { $lt: checkOut },
      checkOutDate: { $gt: checkIn },
    });
    if (overlappingBooking) {
      return res.status(409).json({ success: false, message: 'This room is already booked for some or all of these dates.', data: null });
    }

    // Compute the charge from the trusted room rate, not client-supplied data.
    const millisecondsPerDay = 24 * 60 * 60 * 1000;
    const nights = Math.round((normalizedCheckOut - normalizedCheckIn) / millisecondsPerDay);
    const totalAmount = nights * room.pricePerNight;
    const booking = await Booking.create({
      customerId,
      roomId,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      numberOfGuests: guests,
      totalAmount,
      bookingStatus: 'Confirmed',
    });
    const result = await populatedBooking(Booking.findById(booking._id));

    return res.status(201).json({
      success: true,
      message: 'Booking created successfully.',
      data: result,
    });
  } catch (error) {
    return sendBookingError(error, res);
  }
}

function normalizedDate(date) {
  const value = new Date(date);
  value.setUTCHours(0, 0, 0, 0);
  return value;
}

async function getAllBookings(req, res) {
  try {
    const bookings = await populatedBooking(Booking.find().sort({ bookingDate: -1 }));
    return res.status(200).json({
      success: true,
      message: 'Bookings retrieved successfully.',
      data: bookings,
    });
  } catch (error) {
    return sendBookingError(error, res);
  }
}

async function getBookingById(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid booking ID.', data: null });
    }

    const booking = await populatedBooking(Booking.findById(req.params.id));
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.', data: null });
    }

    return res.status(200).json({ success: true, message: 'Booking retrieved successfully.', data: booking });
  } catch (error) {
    return sendBookingError(error, res);
  }
}

async function getBookingsByCustomer(req, res) {
  try {
    const { customerId } = req.params;
    if (!mongoose.isValidObjectId(customerId)) {
      return res.status(400).json({ success: false, message: 'Invalid customer ID.', data: null });
    }

    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found.', data: null });
    }

    const bookings = await populatedBooking(Booking.find({ customerId }).sort({ bookingDate: -1 }));
    return res.status(200).json({
      success: true,
      message: 'Customer bookings retrieved successfully.',
      data: bookings,
    });
  } catch (error) {
    return sendBookingError(error, res);
  }
}

async function cancelBooking(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid booking ID.', data: null });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.', data: null });
    }
    if (booking.bookingStatus === 'Cancelled') {
      return res.status(400).json({ success: false, message: 'This booking is already cancelled.', data: null });
    }

    booking.bookingStatus = 'Cancelled';
    await booking.save();
    const result = await populatedBooking(Booking.findById(booking._id));
    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully.',
      data: result,
    });
  } catch (error) {
    return sendBookingError(error, res);
  }
}

module.exports = {
  createBooking,
  getAllBookings,
  getBookingById,
  getBookingsByCustomer,
  cancelBooking,
};
