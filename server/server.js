const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");

// Load environment variables from server/.env
dotenv.config();

// Make sure critical environment variables exist before starting
const requiredEnvVars = ["MONGO_URI", "JWT_SECRET", "CLIENT_URL"];
const missingEnvVars = requiredEnvVars.filter((key) => !process.env[key]);

if (missingEnvVars.length > 0) {
  console.error(
    `Missing required environment variables: ${missingEnvVars.join(", ")}`
  );
  process.exit(1);
}

// Connect to MongoDB Atlas
connectDB();

const app = express();

// Remove any trailing slash from CLIENT_URL so CORS matching stays exact
const allowedOrigin = process.env.CLIENT_URL.replace(/\/+$/, "");

// Allow requests ONLY from our configured frontend URL
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no Origin header (like curl or Postman) or from CLIENT_URL
      if (!origin || origin === allowedOrigin) {
        return callback(null, true);
      }
      return callback(new Error("Blocked by CORS policy."));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// Simple health-check route so you can confirm the API is live on Render
app.get("/", (req, res) => {
  res.json({ message: "MERN User Authentication API is running." });
});

// Mount API routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

// Handle unknown routes (404)
app.use((req, res) => {
  res.status(404).json({ message: "API route not found." });
});

// Global error handler
app.use((err, req, res, next) => {
  if (err.message === "Blocked by CORS policy.") {
    return res.status(403).json({ message: err.message });
  }

  console.error("Server error:", err.message);
  res.status(err.statusCode || 500).json({
    message: err.message || "Internal server error.",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
