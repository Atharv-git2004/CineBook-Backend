const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");

const connectDB = require("./config/db");

// Load environment variables from .env file
dotenv.config();

// Initialize Database Connection
connectDB();

const app = express();

/* ==========================================
   MIDDLEWARE CONFIGURATION
   ========================================== */

/**
 * CORS Configuration: 
 * Ensures the API can communicate with the frontend across different domains.
 * Enabled credentials for secure cookie/token handling in Admin and Partner panels.
 */
app.use(
  cors({
    origin: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

/**
 * Body Parser:
 * Increased limits to accommodate high-resolution image uploads (Posters/Banners).
 */
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

/* ==========================================
   STATIC ASSETS & UPLOAD SETUP
   ========================================== */

const uploadPath = path.join(__dirname, "uploads");

// Ensure the upload directory exists on server startup
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
  console.log("📁 Media uploads directory initialized.");
}

// Serve uploaded images as static assets for responsive frontend rendering
app.use("/uploads", express.static(uploadPath));

/* ==========================================
   API ROUTE DEFINITIONS
   ========================================== */

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/movies", require("./routes/movieRoutes"));
app.use("/api/theaters", require("./routes/theaterRoutes"));
app.use("/api/shows", require("./routes/showRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));

// Root Health Check
app.get("/", (req, res) => {
  const dbStates = ["disconnected", "connected", "connecting", "disconnecting"];
  res.json({
    success: true,
    message: "CineBook Movie Booking System API is online and healthy.",
    database: dbStates[mongoose.connection.readyState] || "unknown",
  });
});

/* ==========================================
   ERROR HANDLING MIDDLEWARE
   ========================================== */



// 404 Route Not Found Handler
app.use((req, res, next) => {
  const error = new Error(`Route Not Found: ${req.originalUrl}`);
  res.status(404);
  next(error);
});

// Global Error Handler for Catching All Exceptions
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  console.error(`❌ Internal Server Error: ${err.message}`);

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    // Stack trace hidden in production for security
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
});

/* ==========================================
   SERVER INITIALIZATION
   ========================================== */

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(
    `🚀 Server active in ${
      process.env.NODE_ENV || "development"
    } mode on port ${PORT}`
  );
});

/* ==========================================
   PROCESS LOGIC & SAFETY
   ========================================== */

// Graceful shutdown on unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error(`🛑 Unhandled Rejection: ${err.message}`);

  server.close(() => {
    process.exit(1);
  });
});