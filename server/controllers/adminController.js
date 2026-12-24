const User = require("../models/User");

// @desc    Get a list of all registered users (Admin only)
// @route   GET /api/admin/users
// @access  Private / Admin
const getAllUsers = async (req, res, next) => {
  try {
    // Exclude password field and show newest users first
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    // Map each document to a clean object
    const formattedUsers = users.map((user) => ({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    }));

    return res.status(200).json({
      count: formattedUsers.length,
      users: formattedUsers,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers };
