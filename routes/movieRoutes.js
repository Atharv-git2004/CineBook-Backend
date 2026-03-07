const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Controller imports
const {
  addMovie,
  getMovies,
  getMovieById,
  updateMovie,
  deleteMovie,
  rateMovie 
} = require("../controllers/movieController");

// Review Controller imports
const { addReview, getMovieReviews } = require("../controllers/reviewController");

// Middleware imports
const { protect, authorize } = require("../middleware/authMiddleware");

/**
 * FILE UPLOAD CONFIGURATION
 * Setup local storage directory for media assets.
 */
const uploadDir = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * MULTER STORAGE ENGINE
 * Generates unique filenames to prevent data collisions.
 */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueName + path.extname(file.originalname));
  }
});

/**
 * FILE VALIDATION
 * Restricts uploads to standard image formats for UI consistency.
 */
const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|webp/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  const mime = allowed.test(file.mimetype);

  if (ext && mime) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only JPEG, PNG, and WebP are allowed."), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit per file
  }
});

// Define multipart fields for both movie posters and featured banners
const uploadFields = upload.fields([
  { name: "poster", maxCount: 1 },
  { name: "banner", maxCount: 1 }
]);

/**
 * MOVIE CORE ROUTES
 */

// 1. Bulk Operations: Fetch all or Add new record
router
  .route("/")
  .get(getMovies)
  .post(
    protect,
    authorize("admin", "theater"),
    uploadFields,
    addMovie
  );

// 2. Interaction Routes: Public viewing and user feedback
router.get("/:movieId/reviews", getMovieReviews); 
router.post("/:movieId/reviews", protect, addReview); 

// 3. Legacy Interaction (Optional)
router.post("/:id/rate", protect, rateMovie);

// 4. Specific Operations: Get, Update, or Remove by ID
router
  .route("/:id")
  .get(getMovieById)
  .put(
    protect,
    authorize("admin", "theater"),
    uploadFields,
    updateMovie
  )
  .delete(
    protect,
    authorize("admin", "theater"),
    deleteMovie
  );

module.exports = router;