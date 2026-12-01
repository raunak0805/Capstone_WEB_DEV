const Booking = require('../models/Booking');
const Event = require('../models/Event');

// @desc    Book tickets for an event
// @route   POST /api/bookings
exports.createBooking = async (req, res) => {
  try {
    const { eventId, seatsBooked } = req.body;
    const seats = Number(seatsBooked);

    if (!eventId || !seats || seats < 1) {
      return res.status(400).json({ message: 'Valid eventId and seatsBooked are required' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.availableSeats < seats) {
      return res.status(400).json({
        message: `Only ${event.availableSeats} seats available`,
      });
    }

    const totalAmount = event.ticketPrice * seats;

    const booking = await Booking.create({
      user: req.user._id,
      event: event._id,
      seatsBooked: seats,
      totalAmount,
    });

    event.availableSeats -= seats;
    await event.save();

    const populated = await booking.populate('event', 'title date time venue city ticketPrice');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged-in user's bookings
// @route   GET /api/bookings/my
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('event', 'title date time venue city posterUrl')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel booking and restore seats
// @route   PATCH /api/bookings/:id/cancel
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }

    booking.status = 'cancelled';
    await booking.save();

    const event = await Event.findById(booking.event);
    if (event) {
      event.availableSeats += booking.seatsBooked;
      await event.save();
    }

    res.json({ message: 'Booking cancelled and seats restored', booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};