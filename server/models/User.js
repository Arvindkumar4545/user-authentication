const mongoose = require("mongoose");

// Define the structure (schema) of a User document in MongoDB
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters long"],
      maxlength: [60, "Name cannot exceed 60 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // Creates a unique index to prevent duplicate emails
      lowercase: true, // Always store emails in lowercase
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters long"],
      // Prevents the hashed password from being returned in queries by default
      select: false,
    },
    role: {
      type: String,
      enum: ["user", "admin"], // Only these two roles are allowed
      default: "user", // Every new signup starts as a regular user
    },
  },
  {
    // Automatically adds createdAt (join date) and updatedAt fields
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
