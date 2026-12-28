const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Movie title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
    },
    posterUrl: {
      type: String,
      required: [true, "Poster URL is required"],
      trim: true,
    },
    bannerUrl: {
      type: String,
      default: "",
      trim: true,
      required: [
        function () {
          return this.isFeatured === true;
        },
        "Banner is required for featured movies",
      ],
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    trailerUrl: {
      type: String,
      trim: true,
      default: "",
    },
    genre: {
      type: [String],
      required: [true, "At least one genre is required"],
      default: [],
      set: function (value) {
        if (typeof value === "string") {
          return value.split(",").map((g) => g.trim());
        }
        return value;
      },
    },
    language: {
      type: String,
      required: [true, "Language is required"],
      trim: true,
    },
    duration: {
      type: Number,
      required: [true, "Duration in minutes is required"],
      min: [1, "Duration must be greater than 0"],
    },
    rating: {
      type: Number,
      default: 0,
      min: [0, "Rating cannot be less than 0"],
      max: [10, "Rating cannot be more than 10"],
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    releaseDate: {
      type: Date,
      required: [true, "Release date is required"],
    },
    cast: [
      {
        name: { type: String, trim: true },
        roleName: { type: String, trim: true },
        image: { type: String, default: "" },
      },
    ],
    isUpcoming: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["Released", "Coming Soon", "Ended"],
      default: "Released",
    },
  },
  { timestamps: true },
);

// 🚀 Pre-save hook: Set status dynamically
movieSchema.pre("save", async function () {
  this.status = this.isUpcoming ? "Coming Soon" : "Released";
});

// High-performance indexing for faster loading and searching
movieSchema.index({ createdAt: -1 });
movieSchema.index({ isFeatured: 1 });
movieSchema.index({ title: "text" }, { language_override: "searchLanguage" });
movieSchema.index({ genre: 1 });

module.exports = mongoose.model("Movie", movieSchema);
