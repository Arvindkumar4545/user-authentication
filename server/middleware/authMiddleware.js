const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Middleware 1: Verify JWT token and attach the logged-in user to req.user
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Expect header in the format: "Bearer <token>"
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Access denied. No token provided.",
      code: "NO_TOKEN",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    // Verify token signature and expiration using JWT_SECRET
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch the latest user record from MongoDB (never include password)
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        message: "User belonging to this token no longer exists.",
        code: "USER_NOT_FOUND",
      });
    }

    // Make user info available to the next middleware or controller
    req.user = user;
    next();
  } catch (error) {
    // Specifically flag expired tokens so the frontend can show a clear message
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Your session has expired. Please log in again.",
        code: "TOKEN_EXPIRED",
      });
    }

    return res.status(401).json({
      message: "Invalid token. Please log in again.",
      code: "INVALID_TOKEN",
    });
  }
};

// Middleware 2: Allow access only if the logged-in user is an admin
// Must always run AFTER protect middleware
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      message: "Access denied. Admins only.",
    });
  }

  next();
};

module.exports = { protect, adminOnly };
