const Movie = require("../models/Movie");

// YouTube URL Sanitizer
const cleanYouTubeUrl = (url) => {
  if (!url) return "";
  let cleanUrl = url.trim();
  if (cleanUrl.includes("<iframe")) {
    const srcMatch = cleanUrl.match(/src="([^"]+)"/);
    cleanUrl = srcMatch ? srcMatch[1] : cleanUrl;
  }
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = cleanUrl.match(regExp);
  const videoId = match && match[2].length === 11 ? match[2] : null;
  return videoId ? `https://www.youtube.com/watch?v=${videoId}` : cleanUrl;
};

// @desc    Create a new movie entry
const addMovie = async (req, res) => {
  try {
    let movieData = { ...req.body };

    if (movieData.genre && typeof movieData.genre === "string") {
      movieData.genre = movieData.genre
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean);
    }

    if (movieData.cast && typeof movieData.cast === "string") {
      try {
        movieData.cast = JSON.parse(movieData.cast);
      } catch (err) {
        movieData.cast = [];
      }
    }

    movieData.isFeatured = String(movieData.isFeatured).toLowerCase() === "true";
    movieData.isUpcoming = String(movieData.isUpcoming).toLowerCase() === "true";

    if (req.files) {
      const protocol = req.protocol;
      const host = req.get("host");
      if (req.files.poster?.[0]) movieData.posterUrl = `${protocol}://${host}/uploads/${req.files.poster[0].filename}`;
      if (req.files.banner?.[0]) movieData.bannerUrl = `${protocol}://${host}/uploads/${req.files.banner[0].filename}`;
    }

    if (movieData.trailerUrl) movieData.trailerUrl = cleanYouTubeUrl(movieData.trailerUrl);
    if (movieData.duration) movieData.duration = Number(movieData.duration);

    const movie = new Movie(movieData);
    const savedMovie = await movie.save();
    return res.status(201).json(savedMovie);
  } catch (error) {
    return res.status(500).json({ message: "Failed to add movie", error: error.message });
  }
};

// ⚡ @desc    Retrieve all movies (Optimized for Speed)
const getMovies = async (req, res) => {
  try {
    // Fetch only the fields needed for the home page for faster loading
    // Using .lean() returns plain JSON objects for better query performance
    const movies = await Movie.find()
      .select("title description posterUrl bannerUrl isFeatured rating totalReviews releaseDate language genre isUpcoming")
      .sort({ createdAt: -1 })
      .lean(); // Returns pure JSON instead of Mongoose documents for faster responses

    return res.status(200).json(movies);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch movies", error: error.message });
  }
};

// @desc    Get detailed information for a single movie
const getMovieById = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id).lean(); // 👈 lean() added for speed
    if (!movie) return res.status(404).json({ message: "Movie not found" });
    return res.status(200).json(movie);
  } catch (error) {
    return res.status(500).json({ message: "Error fetching movie details", error: error.message });
  }
};

// @desc    Update movie details
const updateMovie = async (req, res) => {
  try {
    let updateData = { ...req.body };
    if (updateData.genre && typeof updateData.genre === "string") {
      updateData.genre = updateData.genre.split(",").map((g) => g.trim());
    }
    if (updateData.cast && typeof updateData.cast === "string") {
      try {
        updateData.cast = JSON.parse(updateData.cast);
      } catch (e) {}
    }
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

// @desc    Delete a movie record
const deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (!movie) return res.status(404).json({ message: "Movie not found" });
    return res.status(200).json({ message: "Movie deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Error deleting movie", error: error.message });
  }
};

// @desc    Update movie rating
const rateMovie = async (req, res) => {
  try {
    const { rating } = req.body;
    if (!rating || rating < 1 || rating > 10) return res.status(400).json({ message: "Rating must be between 1 and 10" });

    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).json({ message: "Movie not found" });

    const totalRating = (movie.rating || 0) * (movie.totalReviews || 0);
    const newReviews = (movie.totalReviews || 0) + 1;
    movie.rating = Number(((totalRating + Number(rating)) / newReviews).toFixed(1));
    movie.totalReviews = newReviews;

    await movie.save();
    return res.status(200).json({ newRating: movie.rating, totalReviews: movie.totalReviews });
  } catch (error) {
    return res.status(500).json({ message: "Error submitting rating", error: error.message });
  }
};

module.exports = { addMovie, getMovies, getMovieById, updateMovie, deleteMovie, rateMovie };
