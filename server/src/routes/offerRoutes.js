const express = require('express');
const router = express.Router();
const { createOffer, getOffers, getOfferById, deleteOffer } = require('../controllers/offerController');
const authMiddleware = require('../middleware/auth');
const checkSubscription = require('../middleware/subscriptionMiddleware');

router.post('/', authMiddleware, checkSubscription, createOffer);
router.get('/', authMiddleware, checkSubscription, getOffers);
router.get('/:id', authMiddleware, checkSubscription, getOfferById);
router.delete('/:id', authMiddleware, checkSubscription, deleteOffer);

module.exports = router;
