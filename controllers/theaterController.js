const Theater = require('../models/Theater');
const User = require('../models/User');

/**
 * @desc    Register a new theater request
 * @route   POST /api/theaters/register
 * @access  Private
 */
exports.registerTheater = async (req, res) => {
  try {
    const { name, location, city, phone } = req.body;

    // 1. Validation: Check required fields
    if (!name || !location || !city || !phone) {
      return res.status(400).json({ message: "All fields are required for registration." });
    }

    // 2. Safety: Verify user context from auth middleware
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "User authentication failed. Please log in again." });
    }

    // 3. Check if theater already exists in that city
    const theaterExists = await Theater.findOne({ name, city });
    if (theaterExists) {
      return res.status(400).json({ message: "This theater has already been registered in this city." });
    }

    const theater = new Theater({
      name,
      location,
      city,
      phone,
      owner: req.user._id, 
      isApproved: false,
      reviews: [], 
      numReviews: 0,
      averageRating: 0
    });

    const savedTheater = await theater.save();
    res.status(201).json({
      message: "Theater registration request submitted successfully.",
      theater: savedTheater
    });
  } catch (error) {
    console.error("Registration Error:", error.message);
    res.status(500).json({ 
      message: "Registration failed due to server error", 
      error: error.message 
    });
  }
};

/**
 * @desc    Submit a review for a theater
 * @route   POST /api/theaters/:id/reviews
 * @access  Private
 */
exports.addTheaterReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    
    if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    const theater = await Theater.findById(req.params.id);
    if (!theater) {
      return res.status(404).json({ message: "Theater not found" });
    }

    // Ensure reviews array exists
    if (!theater.reviews) theater.reviews = [];

    const alreadyReviewed = theater.reviews.find(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      return res.status(400).json({ message: "You have already submitted a review for this theater." });
    }

    const review = {
      name: req.user.name || "Anonymous User",
      rating: Number(rating),
      comment: comment || "",
      user: req.user._id,
    };

    theater.reviews.push(review);
    theater.numReviews = theater.reviews.length;

    const totalRating = theater.reviews.reduce((acc, item) => item.rating + acc, 0);
    theater.averageRating = totalRating / theater.reviews.length;

    await theater.save({ validateBeforeSave: false });
    
    res.status(201).json({ message: "Review added successfully" });
  } catch (error) {
    console.error("Add Review Error:", error.message);
    res.status(500).json({ message: "Failed to submit review", error: error.message });
  }
};

/**
 * @desc    Get theaters belonging to the logged-in owner
 * @route   GET /api/theaters/my-theaters
 * @access  Private
 */
exports.getMyTheaters = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Not authorized, user data missing" });
    }

    const theaters = await Theater.find({ owner: req.user._id });
    res.status(200).json(theaters || []);
  } catch (error) {
    console.error("getMyTheaters Error:", error.message);
    res.status(500).json({ message: "Failed to retrieve your theater details", error: error.message });
  }
};

/**
 * @desc    Get all theaters (Admin View)
 * @route   GET /api/theaters/all
 */
exports.getAllTheaters = async (req, res) => {
  try {
    const theaters = await Theater.find({}).populate('owner', 'name email');
    res.status(200).json(theaters || []);
  } catch (error) {
    console.error("getAllTheaters Error:", error.message);
    res.status(500).json({ message: "Database error while fetching theaters", error: error.message });
  }
};

/**
 * @desc    Approve or Reject a theater registration
 * @route   PUT /api/theaters/approve/:id
 */
exports.approveTheater = async (req, res) => {
  try {
    const { status } = req.body; 
    const theater = await Theater.findByIdAndUpdate(
      req.params.id, 
      { isApproved: status }, 
      { new: true }
    );

    if (!theater) return res.status(404).json({ message: "Theater not found" });

    // Elevate user role to 'theater' on approval
    if (status === true) {
      await User.findByIdAndUpdate(theater.owner, { role: 'theater' });
    }

    res.status(200).json({ 
      message: `Theater registration ${status ? 'Approved' : 'Rejected'} successfully`, 
      theater 
    });
  } catch (error) {
    console.error("Approve Theater Error:", error.message);
    res.status(500).json({ message: "Approval process failed", error: error.message });
  }
};

/**
 * @desc    Get approved theaters for public listing
 */
exports.getTheaters = async (req, res) => {
  try {
    const theaters = await Theater.find({ isApproved: true }).select("-reviews").lean();
    res.status(200).json(theaters || []);
  } catch (error) {
    console.error("Get Theaters Error:", error.message);
    res.status(500).json({ message: "Failed to fetch theater list", error: error.message });
  }
};

/**
 * @desc    Get all pending requests
 */
exports.getTheaterRequests = async (req, res) => {
  try {
    const requests = await Theater.find({ isApproved: false }).populate('owner', 'name email');
    res.status(200).json(requests || []);
  } catch (error) {
    console.error("Get Theater Requests Error:", error.message);
    res.status(500).json({ message: "Failed to fetch requests", error: error.message });
  }
};

/**
 * @desc    Get specific theater details
 */
exports.getTheaterById = async (req, res) => {
  try {
    const theater = await Theater.findById(req.params.id).populate('owner', 'name email').lean();
    if (!theater) return res.status(404).json({ message: "Theater not found" });
    res.status(200).json(theater);
  } catch (error) {
    console.error("Get Theater By ID Error:", error.message);
    res.status(500).json({ message: "Invalid Theater ID", error: error.message });
  }
};

/**
 * @desc    Delete a theater
 */
exports.deleteTheater = async (req, res) => {
  try {
    const theater = await Theater.findByIdAndDelete(req.params.id);
    if (!theater) return res.status(404).json({ message: "Theater not found" });
    res.status(200).json({ message: "Theater record removed successfully" });
  } catch (error) {
    console.error("Delete Theater Error:", error.message);
    res.status(500).json({ message: "Deletion failed", error: error.message });
  }
};