const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * @desc    User Schema for Authentication and Profile Management
 * Supports standard email/password registration and Google OAuth.
 */
const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  
  email: { 
    type: String, 
    required: true, 
    unique: true 
  },
  
  /**
   * Password is required only for standard registration.
   * Conditional validation bypasses this for Google OAuth users.
   */
  password: { 
    type: String, 
    required: function() {
      return !this.isGoogleUser;
    }
  },
  
  profilePic: { 
    type: String, 
    default: "" 
  },
  
  isGoogleUser: { 
    type: Boolean, 
    default: false 
  },
  
  /**
   * Access Control Roles
   * 'user'    - Standard Customer
   * 'theater' - Theater Owner/Manager
   * 'admin'   - System Administrator
   */
  role: { 
    type: String, 
    required: true, 
    enum: ['user', 'admin', 'theater'], 
    default: 'user' 
  },
}, { 
  // Automatically track registration and last update dates
  timestamps: true 
});



/**
 * PASSWORD VERIFICATION
 * Compares plain text input with the stored hashed password.
 */
userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

/**
 * PRE-SAVE HOOK
 * Securely hashes the password using bcrypt before persisting to the database.
 */
userSchema.pre('save', async function () {
  // 1. Skip hashing if password field is not modified
  if (!this.isModified('password')) {
    return;
  }

  // 2. Skip hashing if password is null (Google OAuth users)
  if (!this.password) {
    return;
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  } catch (error) {
    throw new Error("Password hashing failed: " + error.message);
  }
});

module.exports = mongoose.model('User', userSchema);