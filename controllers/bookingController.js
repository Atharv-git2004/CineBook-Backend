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

    // Normalize field names
    const finalShowId = show || showId;
    const finalAmount = totalAmount || totalPrice;

    // 1. Basic Validation
    if (!Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({ message: "Please select at least one seat." });
    }

    if (!finalShowId) {
      return res.status(400).json({ message: "Show ID is required." });
    }

    // 2. Double-Check Show Existence
    const showDetails = await Show.findById(finalShowId);
    if (!showDetails) {
      return res.status(404).json({ message: "Show not found." });
    }

    /**
     * 3. ATOMIC PREVENT DOUBLE BOOKING
     * We look for the show ONLY if NONE ($nin) of the requested seats are already booked.
     * If even one seat is already taken, 'updatedShow' will be null.
     */
    const updatedShow = await Show.findOneAndUpdate(
      { 
        _id: finalShowId, 
        bookedSeats: { $nin: seats } // Ensure none of these seats are in the booked list
      },
      { 
        $addToSet: { bookedSeats: { $each: seats } } // Add them atomically
      },
      { new: true } 
    );

    if (!updatedShow) {
      return res.status(400).json({ 
        message: "One or more selected seats have just been booked by someone else. Please choose different seats." 
      });
    }

    // 4. Generate QR Code
    let qrCodeImage = "";
    try {
      const qrData = JSON.stringify({
        bookingRef: transactionId || `TXN-${Date.now()}`,
        show: finalShowId,
        user: req.user._id,
        seats: seats
      });
      qrCodeImage = await QRCode.toDataURL(qrData);
    } catch (qrErr) {
      console.error("QR Error:", qrErr);
    }

    // 5. Create Booking Record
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

    // 6. Return Populated Data
    const populatedBooking = await Booking.findById(savedBooking._id).populate({
      path: 'show',
      populate: [
        { path: 'movie', select: 'title posterUrl' },
        { path: 'theater', select: 'name city location' }
      ]
    });

    res.status(201).json(populatedBooking);

  } catch (error) {
    console.error("Booking Error:", error);
    res.status(500).json({ message: "Server error during booking", error: error.message });
  }
};

/**
 * @desc    Get user's booking history
 */
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('movie', 'title posterUrl')
      .populate('theater', 'name city')
      .populate('show', 'time date screenName')
      .sort({ createdAt: -1 });

    res.status(200).json(bookings || []);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch bookings." });
  }
};

/**
 * @desc    Get bookings for partner's theater
 */
const getTheaterBookings = async (req, res) => {
  try {
    const myTheaters = await Theater.find({ owner: req.user._id });
    if (!myTheaters.length) return res.status(200).json([]);

    const theaterIds = myTheaters.map(t => t._id);
    const bookings = await Booking.find({ theater: { $in: theaterIds } })
      .populate('user', 'name email')
      .populate('movie', 'title posterUrl')
      .populate('show', 'time date screenName')
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch theater bookings." });
  }
};

/**
 * @desc    Cancel booking and release seats
 */
const deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found." });

    // Release seats back to the show
    if (booking.show) {
      await Show.findByIdAndUpdate(booking.show, {
        $pull: { bookedSeats: { $in: booking.seats } }
      });
    }

    await Booking.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Booking cancelled and seats released." });
  } catch (error) {
    res.status(500).json({ message: "Cancellation failed." });
  }
};

const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name email')
      .populate('movie', 'title posterUrl')
      .populate('theater', 'name city location')
      .populate('show');
    if (!booking) return res.status(404).json({ message: "Booking not found." });
    res.status(200).json(booking);
  } catch (error) {
    res.status(500).json({ message: "Error fetching booking details." });
  }
};

const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({})
      .populate('user', 'name email')
      .populate('movie', 'title')
      .populate('theater', 'name')
      .sort({ createdAt: -1 });
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Admin fetch failed." });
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