const express = require('express');
const router = express.Router();

// Import controllers
const { 
    registerTheater, 
    getTheaters, 
    getTheaterById, 
    getTheaterRequests, 
    approveTheater,
    getMyTheaters,
    getAllTheaters,
    addTheaterReview 
} = require('../controllers/theaterController');

// Security and Role-based Access Middleware
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * @route   GET /api/theaters/all
 * @desc    Fetch all theater records for Admin Panel
 * @access  Private (Admin Only)
 */
router.get('/all', protect, authorize('admin'), getAllTheaters);

/**
 * @route   GET /api/theaters/my-theaters
 * @desc    Fetch theaters belonging to the authenticated owner
 * @access  Private (Theater Owner/Admin)
 */
router.get('/my-theaters', protect, authorize('theater', 'admin'), getMyTheaters);

/**
 * @route   GET /api/theaters/requests
 * @desc    Fetch pending registration requests for Admin approval
 * @access  Private (Admin Only)
 */
router.get('/requests', protect, authorize('admin'), getTheaterRequests);

/**
 * @route   POST /api/theaters/register
 * @desc    Submit a new theater registration request
 * @access  Private (User/Theater/Admin)
 */
router.post('/register', protect, authorize('user', 'theater', 'admin'), registerTheater);

/**
 * @route   PUT /api/theaters/approve/:id
 * @desc    Update approval status of a theater request
 * @access  Private (Admin Only)
 */
router.put('/approve/:id', protect, authorize('admin'), approveTheater);

/**
 * @route   POST /api/theaters/:id/reviews
 * @desc    Submit a user review/rating for a theater
 * @access  Private (Authenticated Users)
 */
router.post('/:id/reviews', protect, addTheaterReview);

/**
 * @route   GET /api/theaters
 * @desc    Public listing of all approved theaters
 * @access  Public
 */
router.get('/', getTheaters);

/**
 * @route   GET /api/theaters/:id
 * @desc    Get complete details for a specific theater
 * @access  Public
 * @note    Dyanmic parameters must be placed at the end of the file
 */
router.get('/:id', getTheaterById);

module.exports = router;