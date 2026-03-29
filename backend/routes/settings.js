const express = require("express");
const router = express.Router();
const Settings = require("../models/settings");
const auth = require("../middleware/auth");
const isAdmin = require("../middleware/isAdmin");

// import existing authMiddleware
const { authMiddleware } = require("./authRoutes");

// admin-only middleware
const requireAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Admin access only" });
  }
  next();
};

// ========================
// GET SETTINGS (PUBLIC)
// ========================
router.get("/", async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) settings = await Settings.create({});
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========================
// UPDATE START DATE (ADMIN)
// ========================
router.post("/start", authMiddleware, requireAdmin, async (req, res) => {
  try {
    const { startDate } = req.body;
    let settings = await Settings.findOne();
    if (!settings) settings = new Settings();

    settings.startDate = startDate;
    await settings.save();

    res.json({ message: "Start date updated", settings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========================
// UPDATE DEADLINE (ADMIN)
// ========================
router.post("/deadline", authMiddleware, requireAdmin, async (req, res) => {
  try {
    const { deadline } = req.body;
    let settings = await Settings.findOne();
    if (!settings) settings = new Settings();

    settings.deadline = deadline;
    await settings.save();

    res.json({ message: "Deadline updated", settings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========================
// PUBLISH / UNPUBLISH LEADERBOARD
// ========================
router.post("/leaderboard", authMiddleware, requireAdmin, async (req, res) => {
  try {
    const { leaderboardPublished } = req.body;
    let settings = await Settings.findOne();
    if (!settings) settings = new Settings();

    settings.leaderboardPublished = leaderboardPublished;
    await settings.save();

    res.json({ message: "Leaderboard status updated", settings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;