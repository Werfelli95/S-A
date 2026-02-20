const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// Stats
router.get('/stats', adminController.getDashboardStats);

// Users
router.get('/users', adminController.getAllUsers);
router.post('/users', adminController.createUser);
router.get('/users/:id', adminController.getUserDetails);
router.put('/users/:id/status', adminController.updateUserStatus);

// Offers
router.get('/offers', adminController.getAllOffers);
router.post('/offers', adminController.createOffer);
router.delete('/offers/:id', adminController.deleteOffer);

router.delete('/offers/:id', adminController.deleteOffer);

// Payments
router.get('/payments', adminController.getAllPayments);

module.exports = router;
