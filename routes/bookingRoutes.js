const express = require('express');
const router = express.Router();

// Controller imports for booking logic
const { 
  createBooking, 
  getMyBookings, 
  getTheaterBookings, 
  deleteBooking, 
  getAllBookings 
} = require('../controllers/bookingController');

// Middleware for authentication and role-based access control
const { protect, authorize } = require('../middleware/authMiddleware');

/**
 * @route   POST /api/bookings
 * @desc    Create a new movie ticket booking
 * @access  Private
 */
router.post('/', protect, createBooking);

/**
 * @route   GET /api/bookings/my-bookings
 * @desc    Retrieve booking history for the logged-in customer
 * @access  Private
 */
router.get('/my-bookings', protect, getMyBookings);

/**
 * @route   GET /api/bookings/theater-bookings
 * @desc    Retrieve all bookings for theaters managed by the owner
 * @access  Private (Theater Owner, Admin)
 */
router.get(
  '/theater-bookings', 
  protect, 
  authorize('theater', 'admin'), 
  getTheaterBookings
);

/**
 * @route   GET /api/bookings
 * @desc    Retrieve all system-wide bookings (Super Admin)
 * @access  Private (Admin)
 */
router.get('/', protect, authorize('admin'), getAllBookings);

/**
 * @route   DELETE /api/bookings/:id
 * @desc    Cancel an existing booking
 * @access  Private
 */
router.delete('/:id', protect, deleteBooking);

module.exports = router;