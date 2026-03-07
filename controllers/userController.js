const User = require('../models/User'); 

/**
 * @desc    Update user profile information
 * @route   PUT /api/users/profile
 * @access  Private
 */
const updateUserProfile = async (req, res) => {
  try {
    // Locate the user using the ID attached by the Auth middleware
    const user = await User.findById(req.user._id);

    if (user) {
      // Update fields if provided in the request body, otherwise keep existing values
      user.name = req.body.name || user.name;
      user.phone = req.body.phone || user.phone;

      // Persist changes to the database
      const updatedUser = await user.save();

      /**
       * RETURN STANDARDIZED PAYLOAD
       * Returning the token along with updated data ensures the frontend 
       * context remains synced without requiring a re-login.
       */
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        // Extract token from Bearer string to maintain session continuity
        token: req.headers.authorization.split(' ')[1], 
      });
    } else {
      res.status(404).json({ message: 'User profile not found' });
    }
  } catch (error) {
    console.error("Profile Update Error:", error.message);
    res.status(500).json({ message: 'Server error during profile update', error: error.message });
  }
};

module.exports = { updateUserProfile };