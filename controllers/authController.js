const mongoose = require("mongoose");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");

// Initialize Google OAuth Client
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const normalizeEmail = (value) => String(value || "").trim().toLowerCase();

const ensureDbReady = (res) => {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      message: "Database is temporarily unavailable. Please try again in a moment.",
    });
    return false;
  }
  return true;
};

/**
 * @desc Generate a secure JWT Token
 * @param {string} id - User ID
 * @returns {string} Signed JWT
 */
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );
};

/**
 * @desc Standard Email & Password Registration
 * @route POST /api/users/register
 */
const registerUser = async (req, res) => {
  try {
    if (!ensureDbReady(res)) return;

    const { name, email, password, role } = req.body;
    const cleanEmail = normalizeEmail(email);
    const cleanName = String(name || "").trim();

    // Validation: Ensure required fields are present
    if (!cleanName || !cleanEmail || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, and password"
      });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email: cleanEmail });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: "This email is already registered"
      });
    }

    // Create new user record
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      password,
      role: role || "user"
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id)
      }
    });
  } catch (error) {
    console.error("Register Error:", error);
    return res.status(500).json({
      success: false,
      message: "Registration failed due to server error",
      error: error.message
    });
  }
};

/**
 * @desc Standard Email & Password Login
 * @route POST /api/users/login
 */
const loginUser = async (req, res) => {
  try {
    if (!ensureDbReady(res)) return;

    const { email, password } = req.body;
    const cleanEmail = normalizeEmail(email);

    if (!cleanEmail || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide both email and password"
      });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    // Prevent standard login for accounts linked exclusively to Google
    if (user.isGoogleUser && !user.password) {
      return res.status(401).json({
        success: false,
        message: "Account linked with Google. Please use Google Login."
      });
    }

    // Verify password match
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePic: user.profilePic,
        token: generateToken(user._id)
      }
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({
      success: false,
      message: "Login failed due to server error",
      error: error.message
    });
  }
};

/**
 * @desc Google OAuth Login / Account Sync
 * @route POST /api/users/google-login
 */
const googleLogin = async (req, res) => {
  try {
    if (!ensureDbReady(res)) return;

    const { tokenId } = req.body;

    if (!tokenId) {
      return res.status(400).json({ 
        success: false, 
        message: "No Google token provided" 
      });
    }

    // Verify integrity of the Google Token
    const ticket = await client.verifyIdToken({
      idToken: tokenId,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const { name, email, picture } = ticket.getPayload();
    const cleanEmail = normalizeEmail(email);
    let user = await User.findOne({ email: cleanEmail });

    if (user) {
      // Sync existing user data with Google profile
      user.name = name;
      user.profilePic = picture;
      user.isGoogleUser = true; 
      await user.save();
    } else {
      // Create new Google-authenticated user
      user = await User.create({
        name,
        email: cleanEmail,
        profilePic: picture,
        role: "user",
        isGoogleUser: true 
      });
    }

    return res.status(200).json({
      success: true,
      message: "Google login successful",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profilePic: user.profilePic,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    console.error("Google Auth Error:", error);
    return res.status(400).json({
      success: false,
      message: "Google authentication failed",
      error: error.message
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  googleLogin
};