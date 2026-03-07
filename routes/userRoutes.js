const express = require('express');
const router = express.Router();

// Controller import for profile-related logic
const { updateUserProfile } = require('../controllers/userController');

// Middleware to ensure the user is authenticated before accessing the route
const { protect } = require('../middleware/authMiddleware');

/**
 * @route   PUT /api/users/profile
 * @desc    Update authenticated user's profile details
 * @access  Private (Requires JWT Token)
 */
router.put('/profile', protect, updateUserProfile);

module.exports = router;