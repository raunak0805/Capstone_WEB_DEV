const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    category: {
      type: String,
      enum: ['Movie', 'Concert', 'Sports', 'Comedy', 'Theater', 'Other'],
      default: 'Movie',
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    time: {
      type: String,
      required: [true, 'Event time is required'],
    },
    ticketPrice: {
      type: Number,
      required: [true, 'Ticket price is required'],
      min: 0,
    },
    totalSeats: {
      type: Number,
      required: [true, 'Total seats are required'],
      min: 1,
    },
    availableSeats: {
      type: Number,
    },
    posterUrl: {
      type: String,
      default: '',
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

// Event banne par availableSeats ko totalSeats ke barabar set karo
eventSchema.pre('save', function (next) {
  if (this.isNew && this.availableSeats === undefined) {
    this.availableSeats = this.totalSeats;
  }
  next();
});

module.exports = mongoose.model('Event', eventSchema);