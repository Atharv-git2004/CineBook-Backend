const Show = require("../models/Show");
const Theater = require("../models/Theater");

const formatISODate = (dateObj) => {
  const yyyy = dateObj.getFullYear();
  const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
  const dd = String(dateObj.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const addDaysStr = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return formatISODate(d);
};

// Generates seat map dynamically for lightweight shows that omit embedded seats
const buildSeatsArray = (totalSeats, bookedSeats = []) => {
  const count = Number(totalSeats) || 60;
  const bookedSet = new Set((bookedSeats || []).map((s) => String(s)));
  const seats = [];
  for (let i = 1; i <= count; i++) {
    seats.push({
      seatNumber: i,
      isBooked: bookedSet.has(String(i)),
      bookedBy: null,
    });
  }
  return seats;
};

/**
 * @desc    Create a new movie showtime
 * @route   POST /api/shows
 * @access  Private (Admin/Partner)
 */
const addShow = async (req, res) => {
  try {
    const { movie, theater, screenName, date, time, ticketPrice, totalSeats } = req.body;

    if (!movie || !theater || !date || !time || !ticketPrice || !totalSeats) {
      return res.status(400).json({ message: "All fields are required to create a show." });
    }

    const show = new Show({
      movie,
      theater,
      screenName,
      date,
      time,
      ticketPrice,
      totalSeats,
      seats: [],
      bookedSeats: [],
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

    const updatedShow = await Show.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json(updatedShow);
  } catch (error) {
    console.error("Update Show Error:", error);
    res.status(500).json({ message: "Show update failed", error: error.message });
  }
};

/**
 * @desc    Get all shows across all theaters (Super Admin, paginated/filtered for speed)
 * @route   GET /api/shows
 */
const getAllShows = async (req, res) => {
  try {
    const filter = {};
    if (req.query.date) {
      filter.date = req.query.date;
    } else {
      filter.date = { $gte: addDaysStr(0), $lte: addDaysStr(7) };
    }
    const limit = Math.min(Number(req.query.limit) || 250, 500);

    const shows = await Show.find(filter)
      .select("-seats")
      .populate("movie", "title posterUrl")
      .populate("theater", "name city")
      .sort({ date: 1, time: 1 })
      .limit(limit)
      .lean();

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
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Unauthorized. User context missing." });
    }

    const myTheaters = await Theater.find({ owner: req.user._id }).select("_id").lean();
    if (!myTheaters || myTheaters.length === 0) {
      return res.status(200).json([]);
    }

    const theaterIds = myTheaters.map((t) => t._id);
    const filter = {
      theater: { $in: theaterIds },
      date: req.query.date ? req.query.date : { $gte: addDaysStr(0), $lte: addDaysStr(14) },
    };

    const shows = await Show.find(filter)
      .select("-seats")
      .populate("movie", "title posterUrl language genre")
      .populate("theater", "name city")
      .sort({ date: 1, time: 1 })
      .limit(300)
      .lean();

    res.status(200).json(shows);
  } catch (error) {
    console.error("Critical Error in getMyShows:", error.message);
    res.status(500).json({ message: "Failed to fetch your shows due to server error", error: error.message });
  }
};

/**
 * @desc    Get available shows for a specific movie (Fast indexed date-window query)
 * @query   ?date=YYYY-MM-DD  (exact day)
 *          ?days=N           (window from today, default 7)
 */
const getShowsByMovie = async (req, res) => {
  try {
    const { movieId } = req.params;
    const now = new Date();
    const todayStr = formatISODate(now);
    const currentTime =
      now.getHours().toString().padStart(2, "0") + ":" + now.getMinutes().toString().padStart(2, "0");

    let query;
    if (req.query.date) {
      const requestedDate = req.query.date;
      if (requestedDate === todayStr) {
        query = { movie: movieId, date: todayStr, time: { $gte: currentTime } };
      } else {
        query = { movie: movieId, date: requestedDate };
      }
    } else {
      const days = Math.min(Math.max(Number(req.query.days) || 3, 1), 30);
      const endDateStr = addDaysStr(days - 1);
      query = {
        movie: movieId,
        $or: [
          { date: { $gt: todayStr, $lte: endDateStr } },
          { date: todayStr, time: { $gte: currentTime } },
        ],
      };
    }

    const shows = await Show.find(query)
      .select("-seats")
      .populate("theater", "name location city")
      .sort({ date: 1, time: 1 })
      .lean();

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
      .populate("movie", "title posterUrl language bannerUrl genre trailerUrl")
      .populate("theater", "name location city")
      .lean();

    if (!show) {
      return res.status(404).json({ message: "Show not found" });
    }

    // Build seat map dynamically when seats array is omitted for compact storage
    if (!Array.isArray(show.seats) || show.seats.length === 0) {
      show.seats = buildSeatsArray(show.totalSeats, show.bookedSeats);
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
 * @desc    Get shows for a specific theater (fast date-filtered query)
 */
const getShowsByTheater = async (req, res) => {
  try {
    const todayStr = addDaysStr(0);
    const requestedDate = req.query.date;
    const filter = requestedDate
      ? { theater: req.params.theaterId, date: requestedDate }
      : { theater: req.params.theaterId, date: { $gte: todayStr, $lte: addDaysStr(1) } };

    const shows = await Show.find(filter)
      .select("-seats")
      .populate("movie", "title posterUrl language genre")
      .sort({ date: 1, time: 1 })
      .lean();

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
  deleteShow,
};
