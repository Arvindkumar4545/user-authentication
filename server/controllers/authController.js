const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Simple email format regex for server-side validation
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Helper to create a signed JWT that expires in 1 hour
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1h", // Bonus requirement: token expires after 1 hour
    }
  );
};

// Helper to shape the user object returned to the frontend (never includes password)
const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // 1. Validate that all fields are provided and are strings
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        message: "Name, email, and password are required.",
      });
    }

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      return res.status(400).json({
        message: "Name must be at least 2 characters long.",
      });
    }

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long.",
      });
    }

    // 2. Reject duplicate emails
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    // 3. Hash the password with bcrypt (10 salt rounds is a good standard)
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 4. Create the user in MongoDB — role is always hardcoded to "user"
    // so nobody can send role: "admin" in the signup request
    const user = await User.create({
      name: trimmedName,
      email: normalizedEmail,
      password: hashedPassword,
      role: "user",
    });

    // 5. Return success response without the password
    return res.status(201).json({
      message: "Account created successfully. Please log in.",
      user: formatUser(user),
    });
  } catch (error) {
    // Handle MongoDB unique index error as an extra safeguard
    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }
    next(error);
  }
};

// @desc    Log in an existing user and return a JWT
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // 1. Validate input
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!EMAIL_REGEX.test(normalizedEmail) || !password) {
      return res.status(400).json({
        message: "Please enter a valid email and password.",
      });
    }

    // 2. Find user and explicitly include the password field for comparison
    const user = await User.findOne({ email: normalizedEmail }).select("+password");

    // Use the same generic message whether the email or password is wrong
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // 3. Compare plain password from login form with hashed password in DB
    const isPasswordMatch = await bcrypt.compare(password, user.password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // 4. Generate a JWT valid for 1 hour
    const token = generateToken(user);

    // 5. Send token and safe user profile (never the password)
    return res.status(200).json({
      message: "Login successful.",
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get the currently logged-in user's profile
// @route   GET /api/auth/me
// @access  Private (requires valid JWT)
const getCurrentUser = async (req, res) => {
  // req.user was already loaded (without password) by the protect middleware
  return res.status(200).json({
    user: formatUser(req.user),
  });
};

module.exports = { registerUser, loginUser, getCurrentUser };
