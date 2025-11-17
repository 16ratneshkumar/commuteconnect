const express = require('express');
const router = express.Router();
const { createRide, getAllRides, bookRide } = require('../controllers/rideController');

// Routes
router.post('/', createRide);
router.get('/', getAllRides);
router.post('/:rideId/book', bookRide); // new booking route

module.exports = router;
