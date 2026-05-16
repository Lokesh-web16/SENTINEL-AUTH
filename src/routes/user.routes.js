const express = require('express');

const userController = require('../controllers/user.controller');
const { protect } = require('../middleware/auth');

const router = express.Router();

/**
 * @route   GET /api/users/me
 * @desc    Get current authenticated user's profile
 * @access  Private (Bearer token required)
 */
router.get('/me', protect, userController.getMe);

module.exports = router;
