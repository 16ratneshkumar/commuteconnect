const Ride = require('../models/Ride');

// ✅ GET /bookings/my
exports.getUserBookings = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({ message: 'Unauthorized - please log in' });
    }

    // Find rides where this user has made a booking
    const rides = await Ride.find({ 'bookings.user': userId });

    // Extract user's individual bookings
    const bookings = [];
    rides.forEach((ride) => {
      ride.bookings.forEach((b) => {
        if (b.user && b.user.toString() === userId.toString()) {
          bookings.push({
            _id: b._id,
            seats: b.seats,
            bookedAt: b.bookedAt,
            ride: {
              _id: ride._id,
              startLocation: ride.startLocation,
              destination: ride.destination,
              date: ride.date,
              time: ride.time,
              availableSeats: ride.availableSeats,
            },
          });
        }
      });
    });

    res.json({ bookings });
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    res.status(500).json({ message: 'Server error fetching bookings' });
  }
};

// ❌ DELETE /bookings/:id
exports.cancelBooking = async (req, res) => {
  try {
    const userId = req.user?._id;
    const bookingId = req.params.id;

    // Find ride containing the booking
    const ride = await Ride.findOne({ 'bookings._id': bookingId });
    if (!ride) return res.status(404).json({ message: 'Booking not found' });

    // Find the booking within that ride
    const booking = ride.bookings.id(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // Ensure the logged-in user owns it
    if (booking.user && booking.user.toString() !== userId.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }

    // Restore available seats
    ride.availableSeats += booking.seats;

    // Remove the booking from the array
    booking.deleteOne();

    await ride.save();

    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({ message: 'Server error cancelling booking' });
  }
};
