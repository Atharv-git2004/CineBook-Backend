const express = require("express");
const router = express.Router();

// Import controllers for authentication logic
const {
  registerUser,
  loginUser,
  googleLogin 
} = require("../controllers/authController");

/**
 * @route   POST /api/auth/register
 * @desc    Handle new user registration
 * @access  Public
 */
router.post("/register", registerUser);

/**
 * @route   POST /api/auth/login
 * @desc    Handle standard email/password login
 * @access  Public
 */
router.post("/login", loginUser);

/**
 * @route   POST /api/auth/google
 * @desc    Handle Google OAuth 2.0 authentication
 * @access  Public
 */
router.post("/google", googleLogin);

module.exports = router;