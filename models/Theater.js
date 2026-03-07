const mongoose = require('mongoose');

/**
 * @desc    Schema for Cinema Theaters
 * Stores facility details, screen configurations, and user reviews.
 */
const theaterSchema = new mongoose.Schema({
  // Name of the cinema hall
  name: { 
    type: String, 
    required: [true, "Theater name is required"],
    trim: true 
  },

  // Physical street address or landmark
  location: { 
    type: String, 
    required: [true, "Location is required"] 
  },

  // City where the theater is located
  city: { 
    type: String, 
    required: [true, "City is required"]
  },

  // Contact number for the box office or manager
  phone: { 
    type: String, 
    required: [true, "Phone number is required"] 
  },

  // Reference to the User (Partner) who owns/manages this theater
  owner: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },

  /**
   * SCREEN CONFIGURATION
   * Enables dynamic grid generation for seat selection interfaces.
   */
  screens: [
    {
      name: { type: String, required: true },
      rows: { type: Number, required: true },
      cols: { type: Number, required: true },
      totalSeats: { type: Number, required: true }
    }
  ],

  // List of facilities like '4K', 'Dolby Atmos', 'Parking', 'Cafeteria'
  amenities: { 
    type: [String], 
    default: [] 
  },

  // Status flag for administrative verification
  isApproved: { 
    type: Boolean, 
    default: false 
  },
  
  /**
   * THEATER REVIEWS & RATINGS
   * Embedded sub-document for localized feedback.
   */
  reviews: [
    {
      user: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
      },
      name: { type: String, required: true }, 
      rating: { 
        type: Number, 
        required: true, 
        min: 1, 
        max: 5 
      },
      comment: { type: String, required: true },
      createdAt: { type: Date, default: Date.now }
    }
  ],
  
  // Aggregate rating calculated from the reviews array
  averageRating: { 
    type: Number, 
    default: 0 
  },
  
  // Total count of unique user ratings
  numReviews: { 
    type: Number, 
    default: 0 
  }
}, { 
  // Automatically track registration and update dates
  timestamps: true 
});

/**
 * REPAIR FIX: Compile the Schema into a Model and export it.
 * This allows the use of .find(), .findOne(), etc., in controllers.
 */
const Theater = mongoose.model('Theater', theaterSchema);

module.exports = Theater;