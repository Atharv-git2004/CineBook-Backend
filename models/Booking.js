const mongoose = require('mongoose');

/**
 * @desc    Schema for Movie Ticket Bookings
 * Includes references to User, Show, Theater, and Movie for comprehensive reporting.
 */
const bookingSchema = new mongoose.Schema({
  // Reference to the customer who made the booking
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', 
    required: true
  },
  
  // Reference to specific showtime details (Date, Time, Screen)
  show: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Show', 
    required: true
  },
  
  // Reference to the Theater for ownership-based filtering
  theater: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Theater', // Updated to 'Theater' model for consistency
    required: true
  },
  
  // Reference to the Movie for easy history tracking and analytics
  movie: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Movie',
    required: true
  },
  
  // Array of seat identifiers, e.g., ["A1", "A2"]
  seats: {
    type: [String], 
    required: true
  },
  
  // Calculated cost of the transaction
  totalAmount: {
    type: Number,
    required: [true, "Total amount is required for booking"]
  },
  
  // Booking lifecycle status
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Cancelled'],
    default: 'Confirmed' 
  },
  
  // Payment transaction status
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Completed', 'Failed'],
    default: 'Completed'
  },
  
  // External payment gateway reference ID
  transactionId: {
    type: String,
    required: true
  },
  
  // Base64 encoded QR data for digital ticket verification
  qrCode: {
    type: String 
  },
  
  // Date when the booking was finalized
  bookingDate: {
    type: Date,
    default: Date.now
  }
}, { 
  // Automatically manage createdAt and updatedAt fields
  timestamps: true 
});

module.exports = mongoose.model('Booking', bookingSchema);