const express = require('express');
const router = express.Router();
const { 
  addShow, 
  updateShow, 
  getAllShows, 
  getMyShows, 
  getShowsByMovie, 
  getShowsByTheater,
  getShowById, 
  deleteShow 
} = require('../controllers/showController');

// Import authentication middleware to secure sensitive routes
const { protect, authorize } = require('../middleware/authMiddleware'); 

/**
 * @route   GET /api/shows
 * @desc    Get all shows (Global overview)
 * @access  Public/Admin
 */
router.get('/', getAllShows);

/**
 * @route   GET /api/shows/my-shows
 * @desc    Get shows specific to the logged-in theater owner
 * @access  Private (Requires 'protect' middleware to identify the owner)
 */
router.get('/my-shows', protect, authorize('theater', 'admin'), getMyShows);

/**
 * @route   GET /api/shows/movie/:movieId
 * @desc    Filter showtimes by movie ID for public booking
 */
router.get('/movie/:movieId', getShowsByMovie);

/**
 * @route   GET /api/shows/theater/:theaterId
 * @desc    Filter showtimes by theater ID
 */
router.get('/theater/:theaterId', getShowsByTheater);

/**
 * @route   POST /api/shows
 * @desc    Create a new show record
 * @access  Private (Admin/Theater Owner)
 */
router.post('/', protect, authorize('theater', 'admin'), addShow);

/**
 * @route   GET /api/shows/:id
 * @desc    Get detailed information for a single show (Booking view)
 */
router.get('/:id', getShowById);

/**
 * @route   PUT /api/shows/:id
 * @desc    Update show details (pricing, timing, etc.)
 * @access  Private (Admin/Theater Owner)
 */
router.put('/:id', protect, authorize('theater', 'admin'), updateShow);

/**
 * @route   DELETE /api/shows/:id
 * @desc    Remove a show from the schedule
 * @access  Private (Admin/Theater Owner)
 */
router.delete('/:id', protect, authorize('theater', 'admin'), deleteShow);

module.exports = router;