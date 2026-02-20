const express = require('express');
const router = express.Router();
const {
    createSubscription,
    initiatePayment,
    handlePaymentCallback,
    getPaymentHistory,
    getCurrentSubscription,
    cancelSubscription
} = require('../controllers/paymentController');
const authMiddleware = require('../middleware/auth');

router.post('/subscribe', authMiddleware, createSubscription);
router.post('/initiate', authMiddleware, initiatePayment);
router.post('/callback', handlePaymentCallback); // No auth for webhook
router.get('/history', authMiddleware, getPaymentHistory);
router.get('/subscription', authMiddleware, getCurrentSubscription);
router.post('/cancel', authMiddleware, cancelSubscription);

module.exports = router;
