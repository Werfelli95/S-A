const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, getCompanyProfile } = require('../controllers/profileController');
const authMiddleware = require('../middleware/auth');

router.get('/:id', getProfile);
router.put('/', authMiddleware, updateProfile);
router.get('/company/:id', getCompanyProfile);

module.exports = router;
