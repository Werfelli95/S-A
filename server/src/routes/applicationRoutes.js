const express = require('express');
const router = express.Router();
const { upload, applyToOffer, getStudentApplications, getCompanyApplications, updateApplicationStatus } = require('../controllers/applicationController');
const authenticateToken = require('../middleware/auth');
const checkSubscription = require('../middleware/subscriptionMiddleware');

router.post('/', authenticateToken, checkSubscription, upload.single('cv'), applyToOffer);
router.get('/my-applications', authenticateToken, checkSubscription, getStudentApplications);
router.get('/company-applications', authenticateToken, checkSubscription, getCompanyApplications);
router.put('/:id/status', authenticateToken, checkSubscription, updateApplicationStatus);

module.exports = router;
