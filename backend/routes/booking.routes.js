const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/booking.controller');
const { requireAuth } = require('../middleware/auth'); // assuming standard auth middleware exists

// Public Routes
router.get('/settings', bookingController.getPublicSettings);
router.post('/verify-coupon', bookingController.verifyCoupon);

// Protected Routes (Requires standard user login)
router.post('/create', requireAuth, bookingController.createBooking);
router.post('/verify', requireAuth, bookingController.verifyPayment);
router.get('/my-tickets', requireAuth, bookingController.getMyTickets);
router.get('/my-bookings', requireAuth, bookingController.getMyBookings);

module.exports = router;
