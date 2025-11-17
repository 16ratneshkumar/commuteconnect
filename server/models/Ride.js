const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false }, // optional if no auth
  seats: { type: Number, required: true },
  bookedAt: { type: Date, default: Date.now },
});

const rideSchema = new mongoose.Schema({
  startLocation: String,
  destination: String,
  date: String,
  time: String,
  availableSeats: Number,
  bookings: [bookingSchema], // track booked seats
}, { timestamps: true });

module.exports = mongoose.model('Ride', rideSchema);
