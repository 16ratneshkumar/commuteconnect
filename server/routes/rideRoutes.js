const express = require('express');
const router = express.Router();
const rideController = require('../controllers/rideController');

router.post('/', rideController.createRide);
router.get('/', rideController.getAllRides);
router.post('/:rideId/book', rideController.bookRide);
router.delete('/:rideId/bookings/:bookingId', rideController.cancelBooking);
router.get('/user/:userId/bookings', rideController.getUserBookings);
router.get('/driver/bookings/:driverId', rideController.getDriverBookings);
// router.get('/driver/bookings', rideController.getDriverBookings);

module.exports = router;
