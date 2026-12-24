const express = require("express");
const { getAllUsers } = require("../controllers/adminController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

// Protected admin-only route: first verify token, then verify admin role
router.get("/users", protect, adminOnly, getAllUsers);

module.exports = router;
