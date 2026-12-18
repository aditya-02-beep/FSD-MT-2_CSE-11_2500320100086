const express = require('express');
const {
  createBooking,
  getAllBookings,
  getBookingById,
  getBookingsByCustomer,
  cancelBooking,
} = require('../controllers/bookingController');

const router = express.Router();

router.route('/').post(createBooking).get(getAllBookings);
router.get('/customer/:customerId', getBookingsByCustomer);
router.get('/:id', getBookingById);
router.put('/:id/cancel', cancelBooking);

module.exports = router;
