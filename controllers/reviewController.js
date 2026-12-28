const Review = require('../models/Review');
const Movie = require('../models/Movie');

/**
 * @desc    Fetch all reviews for a specific movie
 * @route   GET /api/movies/:movieId/reviews
 * @access  Public
 */
exports.getMovieReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ movie: req.params.movieId })
      .populate('user', 'name')
      .sort('-createdAt')
      .lean();
    
    // Always return an array to ensure frontend map functions don't break
    res.status(200).json(reviews || []);
  } catch (err) {
    console.error("Fetch Reviews Error:", err);
    res.status(500).json({ 
      message: "Failed to retrieve reviews", 
      error: err.message 
    });
  }
};

/**
 * @desc    Submit a new movie review and recalculate average rating
 * @route   POST /api/movies/:movieId/reviews
 * @access  Private
 */
exports.addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const movieId = req.params.movieId;

    // 1. Authorization Check
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Unauthorized. Please login to post a review." });
    }
    const userId = req.user._id;

    // 2. Existence Check: Verify movie exists before processing
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).json({ message: "Movie not found" });
    }

    // 3. Duplicate Prevention: Check if user already reviewed this movie
    const existingReview = await Review.findOne({ movie: movieId, user: userId });
    if (existingReview) {
      return res.status(400).json({ message: "You have already submitted a review for this movie." });
    }

    // 4. Record Initialization
    const review = new Review({
      movie: movieId,
      user: userId,
      rating: Number(rating),
      comment
    });

    await review.save();

    /**
     * RATING SYNC LOGIC
     * Fetches all reviews to maintain an accurate rolling average.
     */
    const allReviews = await Review.find({ movie: movieId });
    const totalReviews = allReviews.length;
    
    // Calculate new arithmetic mean
    const totalRatingSum = allReviews.reduce((acc, item) => item.rating + acc, 0);
    const avgRating = totalReviews > 0 ? totalRatingSum / totalReviews : 0;

    // 5. Atomic Movie Model Update
    await Movie.findByIdAndUpdate(movieId, { 
      rating: Number(avgRating.toFixed(1)), 
      totalReviews: totalReviews 
    });

    // 6. Response Preparation
    const populatedReview = await Review.findById(review._id).populate('user', 'name');

    if (populatedReview) {
      res.status(201).json({
        ...populatedReview._doc,
        newAverageRating: avgRating.toFixed(1)
      });
    } else {
      throw new Error("Internal server error during record population");
    }

  } catch (err) {
    console.error("Review Submission Error:", err);
    res.status(500).json({ 
      message: "An error occurred while posting your review", 
      error: err.message 
    });
  }
};