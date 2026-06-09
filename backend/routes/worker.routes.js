const express = require('express');
const router = express.Router();
const workerController = require('../controllers/worker.controller');

const { requireAuth } = require('../middleware/auth');

router.post('/login', workerController.workerLogin);

// Protected routes (require worker token)
router.get('/stats', requireAuth, workerController.getStats);
router.get('/history', requireAuth, workerController.getHistory);
router.get('/scan/:ticketId', requireAuth, workerController.verifyTicket);
router.post('/scan/:ticketId/approve', requireAuth, workerController.approveTicket);

module.exports = router;
