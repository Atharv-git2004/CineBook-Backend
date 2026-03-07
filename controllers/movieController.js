const Movie = require("../models/Movie");

/**
 * YouTube URL Sanitization Helper
 * Extracts the video ID and returns a standard watch URL.
 * Supports standard URLs, embeds, shorts, and iframe strings.
 */
const cleanYouTubeUrl = (url) => {
  if (!url) return "";
  let cleanUrl = url.trim();

  // Handle iframe embed code input
  if (cleanUrl.includes("<iframe")) {
    const srcMatch = cleanUrl.match(/src="([^"]+)"/);
    cleanUrl = srcMatch ? srcMatch[1] : cleanUrl;
  }

  // Regex to extract 11-character YouTube video ID
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = cleanUrl.match(regExp);
  const videoId = match && match[2].length === 11 ? match[2] : null;

  return videoId ? `https://www.youtube.com/watch?v=${videoId}` : cleanUrl;
};

/**
 * @desc    Create a new movie entry
 * @route   POST /api/movies
 */
const addMovie = async (req, res) => {
  try {
    let movieData = { ...req.body };

    // Format Genre string into a clean Array
    if (movieData.genre && typeof movieData.genre === "string") {
      movieData.genre = movieData.genre.split(",").map((g) => g.trim()).filter((g) => g !== "");
    }

    // Parse Cast JSON string if provided from a FormData object
    if (movieData.cast && typeof movieData.cast === "string") {
      try {
        movieData.cast = JSON.parse(movieData.cast);
      } catch (err) {
        movieData.cast = [];
      }
    }

    // Ensure Boolean values are correctly typed
    movieData.isFeatured = String(movieData.isFeatured).toLowerCase() === "true";
    movieData.isUpcoming = String(movieData.isUpcoming).toLowerCase() === "true";

    // Dynamic File Upload Path Resolution
    if (req.files) {
      const protocol = req.protocol;
      const host = req.get("host");
      if (req.files.poster?.[0]) {
        movieData.posterUrl = `${protocol}://${host}/uploads/${req.files.poster[0].filename}`;
      }
      if (req.files.banner?.[0]) {
        movieData.bannerUrl = `${protocol}://${host}/uploads/${req.files.banner[0].filename}`;
      }
    }

    // Process YouTube trailer and numeric duration
    if (movieData.trailerUrl) movieData.trailerUrl = cleanYouTubeUrl(movieData.trailerUrl);
    if (movieData.duration) movieData.duration = Number(movieData.duration);

    const movie = new Movie(movieData);
    const savedMovie = await movie.save();

    return res.status(201).json(savedMovie);
  } catch (error) {
    console.error("Add Movie Error:", error);
    return res.status(500).json({ message: "Failed to add movie", error: error.message });
  }
};

/**
 * @desc    Retrieve all movies (Sorted by newest first)
 * @route   GET /api/movies
 */
const getMovies = async (req, res) => {
  try {
    const movies = await Movie.find().sort({ createdAt: -1 });
    return res.status(200).json(movies);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch movies", error: error.message });
  }
};

/**
 * @desc    Get detailed information for a single movie
 * @route   GET /api/movies/:id
 */
const getMovieById = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ message: "Movie not found" });
    }
    return res.status(200).json(movie);
  } catch (error) {
    return res.status(500).json({ message: "Error fetching movie details", error: error.message });
  }
};

/**
 * @desc    Update movie details and handle new file uploads
 * @route   PUT /api/movies/:id
 */
const updateMovie = async (req, res) => {
  try {
    let updateData = { ...req.body };

    // Update Genre and Cast formatting
    if (updateData.genre && typeof updateData.genre === "string") {
      updateData.genre = updateData.genre.split(",").map((g) => g.trim());
    }

    if (updateData.cast && typeof updateData.cast === "string") {
      try { updateData.cast = JSON.parse(updateData.cast); } catch (e) {}
    }

    // Handle Image Updates
    if (req.files) {
      const protocol = req.protocol;
      const host = req.get("host");
      if (req.files.poster?.[0]) updateData.posterUrl = `${protocol}://${host}/uploads/${req.files.poster[0].filename}`;
      if (req.files.banner?.[0]) updateData.bannerUrl = `${protocol}://${host}/uploads/${req.files.banner[0].filename}`;
    }

    if (updateData.trailerUrl) updateData.trailerUrl = cleanYouTubeUrl(updateData.trailerUrl);

    const movie = await Movie.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!movie) return res.status(404).json({ message: "Movie not found" });

    return res.status(200).json(movie);
  } catch (error) {
    return res.status(500).json({ message: "Failed to update movie", error: error.message });
  }
};

/**
 * @desc    Delete a movie record
 * @route   DELETE /api/movies/:id
 */
const deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (!movie) return res.status(404).json({ message: "Movie not found" });
    return res.status(200).json({ message: "Movie deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Error deleting movie", error: error.message });
  }
};

/**
 * @desc    Update movie rating dynamically
 * @route   POST /api/movies/:id/rate
 */
const rateMovie = async (req, res) => {
  try {
    const { rating } = req.body;
    if (!rating || rating < 1 || rating > 10) {
      return res.status(400).json({ message: "Rating must be between 1 and 10" });
    }

    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ message: "Movie not found" });

    // Calculate rolling average for ratings
    const totalRating = (movie.rating || 0) * (movie.totalReviews || 0);
    const newReviews = (movie.totalReviews || 0) + 1;
    const newRating = (totalRating + Number(rating)) / newReviews;

    movie.rating = Number(newRating.toFixed(1));
    movie.totalReviews = newReviews;

    await movie.save();
    return res.status(200).json({ newRating: movie.rating, totalReviews: movie.totalReviews });
  } catch (error) {
    return res.status(500).json({ message: "Error submitting rating", error: error.message });
  }
};

module.exports = { addMovie, getMovies, getMovieById, updateMovie, deleteMovie, rateMovie };