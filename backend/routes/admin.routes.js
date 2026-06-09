const express = require('express');
const router = express.Router();
const adminAuth = require('../middleware/adminAuth');
const adminController = require('../controllers/admin.controller');

// Apply strict admin authentication to all routes below
router.use(adminAuth);

// Dashboard Stats
router.get('/stats', adminController.getStats);

// Users
router.get('/users', adminController.getUsers);

// Workers
router.get('/workers', adminController.getWorkers);
router.post('/workers', adminController.createWorker);
router.patch('/workers/:id/toggle', adminController.toggleWorkerStatus);

// Bookings & Tickets
router.get('/bookings', adminController.getBookings);
router.get('/tickets', adminController.getTickets);

// Settings
router.get('/settings', adminController.getSettings);
router.put('/settings', adminController.updateSettings);

// Pricing (Ticket Types)
router.get('/pricing', adminController.getPricing);
router.post('/pricing', adminController.createPricing);
router.put('/pricing/:id', adminController.updatePricing);
router.patch('/pricing/:id/toggle', adminController.togglePricingStatus);

// Coupons
router.get('/coupons', adminController.getCoupons);
router.post('/coupons', adminController.createCoupon);
router.patch('/coupons/:id/toggle', adminController.toggleCouponStatus);

module.exports = router;
