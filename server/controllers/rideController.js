const Ride = require('../models/Ride');

// ------------------------
// Create a new ride
// ------------------------
exports.createRide = async (req, res) => {
  try {
    const { startLocation, destination, date, time, availableSeats } = req.body;

    const ride = new Ride({
      startLocation,
      destination,
      date,
      time,
      availableSeats,
    });

    await ride.save();
    res.status(201).json({ success: true, ride });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// ------------------------
// Get all rides
// ------------------------
exports.getAllRides = async (req, res) => {
  try {
    const rides = await Ride.find({});
    res.json({ success: true, rides });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// ------------------------
// Book a ride
// ------------------------
exports.bookRide = async (req, res) => {
  try {
    const { rideId } = req.params;
    const { seats, userId } = req.body; // userId is optional if not using auth

    const ride = await Ride.findById(rideId);
    if (!ride) return res.status(404).json({ message: 'Ride not found' });

    if (ride.availableSeats < seats) {
      return res.status(400).json({ message: 'Not enough seats available' });
    }

    ride.availableSeats -= seats;
    ride.bookings.push({
      user: userId || null,
      seats,
    });

    await ride.save();
    res.json({ success: true, ride });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// ------------------------
// Cancel a booking
// ------------------------
exports.cancelBooking = async (req, res) => {
  try {
    const { rideId, bookingId } = req.params;

    const ride = await Ride.findById(rideId);
    if (!ride) return res.status(404).json({ message: 'Ride not found' });

    const booking = ride.bookings.id(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // Restore available seats
    ride.availableSeats += booking.seats;

    // Remove booking
    booking.remove();
    await ride.save();

    res.json({ success: true, message: 'Booking cancelled successfully', ride });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// ------------------------
// Get all bookings of a specific user
// ------------------------
exports.getUserBookings = async (req, res) => {
  try {
    const { userId } = req.params;

    const rides = await Ride.find({ 'bookings.user': userId }).populate('bookings.user');
    const bookings = [];

    rides.forEach((ride) => {
      ride.bookings.forEach((b) => {
        if (b.user && b.user._id.toString() === userId) {
          bookings.push({
            rideId: ride._id,
            startLocation: ride.startLocation,
            destination: ride.destination,
            date: ride.date,
            time: ride.time,
            seats: b.seats,
            bookedAt: b.bookedAt,
            bookingId: b._id,
          });
        }
      });
    });

    res.json({ success: true, bookings });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// ------------------------
// Get all bookings for a driver's rides
// ------------------------
exports.getDriverBookings = async (req, res) => {
  try {
    // Assuming the driver owns the rides
    const rides = await Ride.find({}).populate('bookings.user', 'name email');

    const result = rides.map((ride) => ({
      rideId: ride._id,
      startLocation: ride.startLocation,
      destination: ride.destination,
      date: ride.date,
      time: ride.time,
      availableSeats: ride.availableSeats,
      bookings: ride.bookings.map((b) => ({
        bookingId: b._id,
        user: b.user,
        seats: b.seats,
        bookedAt: b.bookedAt,
      })),
    }));

    res.json({ success: true, rides: result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};
