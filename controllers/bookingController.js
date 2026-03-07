const Booking = require('../models/Booking');
const Show = require('../models/Show');
const Theater = require('../models/Theater');
const QRCode = require('qrcode');

/**
 * @desc    Create a new movie ticket booking
 * @route   POST /api/bookings
 * @access  Private
 */
const createBooking = async (req, res) => {
  try {
    const { 
      showId, 
      show, 
      seats, 
      totalAmount, 
      totalPrice, 
      transactionId, 
      paymentMethod 
    } = req.body;

    // Normalize field names to handle varied frontend payloads
    const finalShowId = show || showId;
    const finalAmount = totalAmount || totalPrice;

    // Validation for seats and Show ID
    if (!Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ message: "Please select at least one seat." });
    }

    if (!finalShowId) {
      return res.status(400).json({ message: "Show ID is required for booking." });
    }

    // Fetch show details to verify theater and movie links
    const showDetails = await Show.findById(finalShowId);
    if (!showDetails) {
      return res.status(404).json({ message: "The requested show was not found." });
    }

    /**
     * ATOMIC UPDATE: Prevents Double Booking
     * Updates the Show document ONLY if none of the requested seats are already in bookedSeats.
     */
    const updatedShow = await Show.findOneAndUpdate(
      { 
        _id: finalShowId, 
        bookedSeats: { $nin: seats } 
      },
      { 
        $addToSet: { bookedSeats: { $each: seats } } 
      },
      { new: true } 
    );

    if (!updatedShow) {
      return res.status(400).json({ 
        message: "Sorry, one or more selected seats have already been booked by another user." 
      });
    }

    // QR Code Generation for digital ticket entry
    let qrCodeImage = "";
    try {
      const qrData = JSON.stringify({
        ticket: transactionId || `TXN-${Date.now()}`,
        show: finalShowId,
        user: req.user._id,
        seats: seats
      });
      qrCodeImage = await QRCode.toDataURL(qrData);
    } catch (qrErr) {
      console.error("QR Code Generation Error:", qrErr);
    }

    // Initialize and save the new Booking record
    const newBooking = new Booking({
      user: req.user._id,
      show: finalShowId,
      theater: showDetails.theater, 
      movie: showDetails.movie,     
      seats,
      totalAmount: finalAmount,
      transactionId: transactionId || `TXN-${Date.now()}`,
      qrCode: qrCodeImage,
      paymentMethod: paymentMethod || 'Online',
      paymentStatus: 'Completed',
      status: 'Confirmed'
    });

    const savedBooking = await newBooking.save();

    // Return fully populated booking details
    const populatedBooking = await Booking.findById(savedBooking._id).populate({
      path: 'show',
      populate: [
        { path: 'movie', select: 'title posterUrl' },
        { path: 'theater', select: 'name city location' }
      ]
    });

    res.status(201).json(populatedBooking);

  } catch (error) {
    console.error("Booking Controller Error:", error);
    res.status(500).json({ message: "Booking process failed", error: error.message });
  }
};

/**
 * @desc    Fetch booking history for the logged-in user
 * @route   GET /api/bookings/my-bookings
 */
const getMyBookings = async (req, res) => {
  try {
    if (!req.user?._id) {
        return res.status(401).json({ message: "Unauthorized: User context missing" });
    }

    const bookings = await Booking.find({ user: req.user._id })
      .populate('movie', 'title posterUrl')
      .populate('theater', 'name city')
      .populate('show', 'time date screenName')
      .sort({ createdAt: -1 });

    res.status(200).json(bookings || []);
  } catch (error) {
    console.error("getMyBookings Error:", error.message);
    res.status(500).json({ message: "Failed to retrieve your bookings.", error: error.message });
  }
};

/**
 * @desc    Fetch bookings for theaters owned by the logged-in partner
 * @route   GET /api/bookings/theater-bookings
 */
const getTheaterBookings = async (req, res) => {
  try {
    // FIX: Verify user object and ID
    if (!req.user || !req.user._id) {
        return res.status(401).json({ message: "Unauthorized: Partner access required" });
    }

    // Locate all theaters belonging to the current owner
    const myTheaters = await Theater.find({ owner: req.user._id });
    
    if (!myTheaters || myTheaters.length === 0) {
      return res.status(200).json([]); 
    }

    const theaterIds = myTheaters.map(t => t._id);

    // Retrieve bookings associated with the owner's theater IDs
    const bookings = await Booking.find({ theater: { $in: theaterIds } })
      .populate('user', 'name email')
      .populate('movie', 'title posterUrl')
      .populate('show', 'time date screenName')
      .sort({ createdAt: -1 });

    res.status(200).json(bookings || []);
  } catch (error) {
    console.error("Theater Booking Fetch Error:", error.message);
    res.status(500).json({ message: "Failed to fetch theater bookings.", error: error.message });
  }
};

/**
 * @desc    Get detailed information for a specific booking
 * @route   GET /api/bookings/:id
 */
const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name email')
      .populate('movie', 'title posterUrl')
      .populate('theater', 'name city location')
      .populate('show');

    if (!booking) return res.status(404).json({ message: "Booking record not found." });
    res.status(200).json(booking);
  } catch (error) {
    console.error("getBookingById Error:", error.message);
    res.status(500).json({ message: "Error retrieving booking record.", error: error.message });
  }
};

/**
 * @desc    Cancel a booking and release the reserved seats
 * @route   DELETE /api/bookings/:id
 */
const deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking record not found." });

    // Release specific seats from the Show's bookedSeats array
    if (booking.show) {
        await Show.findByIdAndUpdate(booking.show, {
          $pull: { bookedSeats: { $in: booking.seats } }
        });
    }

    await Booking.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Booking successfully cancelled and seats released." });
  } catch (error) {
    console.error("deleteBooking Error:", error.message);
    res.status(500).json({ message: "Cancellation failed.", error: error.message });
  }
};

/**
 * @desc    Global booking overview for Super Admin
 * @route   GET /api/bookings/all
 */
const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({})
      .populate('user', 'name email')
      .populate('movie', 'title')
      .populate('theater', 'name')
      .sort({ createdAt: -1 });
    res.status(200).json(bookings || []);
  } catch (error) {
    console.error("getAllBookings Error:", error.message);
    res.status(500).json({ message: "Admin data fetch failed.", error: error.message });
  }
};

module.exports = { 
  createBooking, 
  getMyBookings, 
  getBookingById,
  getTheaterBookings, 
  deleteBooking, 
  getAllBookings 
};