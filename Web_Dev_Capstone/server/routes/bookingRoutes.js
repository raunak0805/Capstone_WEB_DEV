const express = require('express');
const path = require('path');
const router = express.Router();

const {
  createBooking,
  getMyBookings,
  cancelBooking,
} = require(path.join(__dirname, '../controllers/bookingController'));

const { protect } = require(path.join(__dirname, '../middleware/authMiddleware'));

// Ticket book karna (logged-in user)
router.post('/', protect, createBooking);

// Apni bookings dekhna
router.get('/my', protect, getMyBookings);

// Booking cancel karke seats wapas karna
router.patch('/:id/cancel', protect, cancelBooking);

module.exports = router;