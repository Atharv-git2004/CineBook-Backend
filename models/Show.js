const mongoose = require('mongoose');

/**
 * @desc    Schema for Movie Showtimes and Real-time Seat Tracking
 * Tracks movie-theater associations, pricing, and individual seat availability.
 */
const showSchema = new mongoose.Schema({
  // Reference to the Movie being screened
  movie: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Movie', 
    required: [true, "Movie ID is required"] 
  },

  // Reference to the Theater hosting the show
  theater: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Theater', 
    required: [true, "Theater ID is required"] 
  },

  // Specific screen or auditorium name
  screenName: { 
    type: String, 
    required: [true, "Screen name is required"],
    trim: true
  },

  // Show date in ISO format (YYYY-MM-DD) for easier frontend filtering
  date: { 
    type: String, 
    required: [true, "Show date is required"] 
  },

  // Show start time (e.g., "18:30" or "06:30 PM")
  time: { 
    type: String, 
    required: [true, "Show time is required"] 
  },

  // Individual ticket cost for this specific show
  ticketPrice: { 
    type: Number, 
    required: [true, "Ticket price is required"] 
  },

  // Capacity of the auditorium
  totalSeats: { 
    type: Number, 
    required: [true, "Total seats count is required"] 
  },
  
  /**
   * SEAT MAP ARRAY
   * Allows for real-time status updates per seat.
   * Enables fluid CSS Grid rendering on the frontend.
   */
  seats: [
    {
      seatNumber: { type: Number },
      isBooked: { type: Boolean, default: false },
      bookedBy: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        default: null 
      }
    }
  ],

  /**
   * CACHED BOOKED SEATS
   * Quick-access array of seat numbers/IDs to optimize frontend validation.
   */
  bookedSeats: { 
    type: [String], 
    default: [] 
  }
}, { 
  // Automatically manage createdAt and updatedAt timestamps
  timestamps: true 
});



// Compound indexes for instant filtering across 6 months of daily shows
showSchema.index({ movie: 1, date: 1, time: 1 });
showSchema.index({ theater: 1, date: 1, time: 1 });
showSchema.index({ date: 1, time: 1 });

module.exports = mongoose.model('Show', showSchema);