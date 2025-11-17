const express = require('express');
const router = express.Router();
const { getUserBookings, cancelBooking } = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware'); // adjust path if needed

router.get('/my', authMiddleware, getUserBookings);
router.delete('/:id', authMiddleware, cancelBooking);

module.exports = router;
