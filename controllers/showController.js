const Show = require('../models/Show');
const Theater = require('../models/Theater');

/**
 * @desc    Create a new movie showtime
 * @route   POST /api/shows
 * @access  Private (Admin/Partner)
 */
const addShow = async (req, res) => {
  try {
    const { movie, theater, screenName, date, time, ticketPrice, totalSeats } = req.body;

    // Validation: Ensure all required fields are present
    if (!movie || !theater || !date || !time || !ticketPrice || !totalSeats) {
      return res.status(400).json({ message: "All fields are required to create a show." });
    }

    // SEAT GENERATION: Creates an initial state for the seat map
    const seats = [];
    for (let i = 1; i <= totalSeats; i++) {
      seats.push({
        seatNumber: i,
        isBooked: false,
        bookedBy: null
      });
    }

    const show = new Show({
      movie,
      theater,
      screenName,
      date,
      time,
      ticketPrice,
      totalSeats,
      seats, 
      bookedSeats: [] 
    });

    const savedShow = await show.save();
    res.status(201).json(savedShow);
  } catch (error) {
    console.error("Add Show Error:", error);
    res.status(500).json({ message: "Failed to create show", error: error.message });
  }
};

/**
 * @desc    Update existing show details
 * @route   PUT /api/shows/:id
 */
const updateShow = async (req, res) => {
  try {
    const show = await Show.findById(req.params.id);

    if (!show) {
      return res.status(404).json({ message: "Show record not found" });
    }

    const updatedShow = await Show.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedShow);
  } catch (error) {
    console.error("Update Show Error:", error);
    res.status(500).json({ message: "Show update failed", error: error.message });
  }
};

/**
 * @desc    Get all shows across all theaters (Super Admin)
 * @route   GET /api/shows
 */
const getAllShows = async (req, res) => {
  try {
    const shows = await Show.find({})
      .populate('movie', 'title posterUrl')
      .populate('theater', 'name city')
      .sort({ date: 1, time: 1 });

    res.status(200).json(shows);
  } catch (error) {
    console.error("Get All Shows Error:", error);
    res.status(500).json({ message: "Error retrieving show list", error: error.message });
  }
};

/**
 * @desc    Get shows for theaters owned by the authenticated owner
 * @route   GET /api/shows/my-shows
 */
const getMyShows = async (req, res) => {
  try {
    // 1. Check if user is attached by protect middleware
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Unauthorized. User context missing." });
    }

    // 2. Identify theaters belonging to the current owner
    const myTheaters = await Theater.find({ owner: req.user._id });
    
    // If owner has no theaters, return empty array immediately
    if (!myTheaters || myTheaters.length === 0) {
      return res.status(200).json([]); 
    }

    const theaterIds = myTheaters.map(t => t._id);

    // 3. Filter shows by the owner's theater IDs
    const shows = await Show.find({ theater: { $in: theaterIds } })
      .populate('movie', 'title posterUrl language genre')
      .populate('theater', 'name city')
      .sort({ date: 1, time: 1 });

    res.status(200).json(shows);
  } catch (error) {
    console.error("Critical Error in getMyShows:", error.message);
    res.status(500).json({ message: "Failed to fetch your shows due to server error", error: error.message });
  }
};

/**
 * @desc    Get available shows for a specific movie (Public View)
 */
const getShowsByMovie = async (req, res) => {
  try {
    const { movieId } = req.params;
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const currentTime = now.getHours().toString().padStart(2, '0') + ":" + 
                        now.getMinutes().toString().padStart(2, '0');

    const shows = await Show.find({
      movie: movieId,
      $or: [
        { date: { $gt: todayStr } },
        { 
          date: todayStr, 
          time: { $gte: currentTime } 
        }
      ]
    })
    .populate('theater', 'name location city') 
    .sort({ date: 1, time: 1 }); 
    
    res.status(200).json(shows);
  } catch (error) {
    console.error("Get Shows By Movie Error:", error);
    res.status(500).json({ message: "Error fetching shows for this movie", error: error.message });
  }
};

/**
 * @desc    Get detailed info and seat map for a single show
 */
const getShowById = async (req, res) => {
  try {
    const show = await Show.findById(req.params.id)
      .populate('movie', 'title posterUrl language bannerUrl genre')
      .populate('theater', 'name location city');
      
    if (!show) {
      return res.status(404).json({ message: "Show not found" });
    }
    
    res.status(200).json(show);
  } catch (error) {
    console.error("Get Show By ID Error:", error);
    res.status(500).json({ message: "Error retrieving show details", error: error.message });
  }
};

/**
 * @desc    Delete a show record
 */
const deleteShow = async (req, res) => {
  try {
    const show = await Show.findByIdAndDelete(req.params.id);
    if (!show) {
      return res.status(404).json({ message: "Show not found" });
    }
    res.status(200).json({ message: "Show deleted successfully" });
  } catch (error) {
    console.error("Delete Show Error:", error);
    res.status(500).json({ message: "Error deleting show record", error: error.message });
  }
};

/**
 * @desc    Get all shows for a specific theater
 */
const getShowsByTheater = async (req, res) => {
  try {
    const shows = await Show.find({ theater: req.params.theaterId })
      .populate('movie', 'title posterUrl language genre')
      .sort({ date: 1, time: 1 });
    res.status(200).json(shows);
  } catch (error) {
    console.error("Get Shows By Theater Error:", error);
    res.status(500).json({ message: "Error fetching theater showtimes", error: error.message });
  }
};

module.exports = { 
  addShow, 
  updateShow, 
  getAllShows, 
  getMyShows, 
  getShowsByMovie, 
  getShowsByTheater,
  getShowById, 
  deleteShow 
};