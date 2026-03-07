const mongoose = require('mongoose');

/**
 * @desc    Schema for Movie Reviews
 * Stores individual ratings and feedback linked to specific users and movies.
 */
const reviewSchema = new mongoose.Schema({
  // Reference to the Movie being reviewed
  movie: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Movie', 
    required: [true, 'Movie ID is required'] 
  },
  
  // Reference to the User providing the feedback
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: [true, 'User ID is required'] 
  },
  
  // Numerical score between 1 and 10
  rating: { 
    type: Number, 
    required: [true, 'Rating is required'], 
    min: 1, 
    max: 10 
  },
  
  // Optional text feedback with strict character limits for UI consistency
  comment: { 
    type: String,
    trim: true,
    maxlength: [500, 'Comment cannot exceed 500 characters']
  }
}, { 
  // Automatically manage createdAt and updatedAt fields for review timelines
  timestamps: true 
});

/**
 * DATABASE INDEXING
 * Compound index ensures that a single user can only submit one review per movie.
 * This prevents data duplication and maintains rating integrity.
 */
reviewSchema.index({ movie: 1, user: 1 }, { unique: true });



module.exports = mongoose.model('Review', reviewSchema);