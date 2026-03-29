const express = require("express");
const router = express.Router();
const User = require("../models/user");
const Team = require("../models/team");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const JWT_SECRET = "supersecretkey"; // ⚠️ change in production

// Middleware
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    console.log("❌ No Authorization header");
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.split(" ")[1];
  console.log("🔑 Incoming Token:", token);

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log("✅ Decoded:", decoded);
    req.user = decoded;
    next();
  } catch (err) {
    console.error("❌ Token verification failed:", err.message);
    return res.status(401).json({ error: "Invalid token" });
  }
}



// ================= Routes =================

// ✅ Register route (teams, evaluators)
router.post("/register", async (req, res) => {
  try {
    const { role } = req.body;

    // === TEAM REGISTRATION ===
    if (role === "team") {
      const { teamName, members } = req.body;

      if (!teamName || !members || members.length === 0) {
        return res.status(400).json({ error: "Team name and members required" });
      }

      // ✅ Ensure exactly one leader
      const leaderCount = members.filter((m) => m.isLeader).length;
      if (leaderCount !== 1) {
        return res.status(400).json({ error: "Exactly one Team Leader must be selected." });
      }

      // create team doc
      const team = new Team({ teamName, members: [] });
      await team.save();

      // create each member as user
      const userIds = [];
      for (const m of members) {
        const existingUser = await User.findOne({ email: m.email });
        if (existingUser) {
          return res.status(400).json({ error: `Email already registered: ${m.email}` });
        }

        const user = new User({
          name: m.name,
          email: m.email,
          password: m.password,
          role: "teamMember",
          team: team._id,
          isLeader: m.isLeader,
        });
        await user.save();
        userIds.push(user._id);
      }

      // link members
      team.members = userIds;
      await team.save();

      return res.status(201).json({ message: "Team registered successfully", team });
    }

    // === EVALUATOR REGISTRATION ===
    if (role === "evaluator") {
      const { name, email, password, address, phone, qualification, experience } = req.body;

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: "Email already registered" });
      }

      const evaluator = new User({
        name,
        email,
        password,
        role: "evaluator",
        approved: false, // requires admin approval
        address,
        phone,
        qualification,
        experience,
      });
      await evaluator.save();

      return res.status(201).json({ message: "Evaluator registered successfully", evaluator });
    }

    // === OTHER USERS (if needed) ===
    return res.status(400).json({ error: "Invalid role" });
  } catch (err) {
    console.error("❌ Registration Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Login route
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ error: "Invalid credentials" });

    // Find teamId if user is a leader or member
    let teamId = null;
    if (user.role === "teamMember" || user.role === "teamLead") {
      const team = await Team.findOne({
        $or: [{ leader: user._id }, { members: user._id }],
      });
      if (team) teamId = team._id;
    }

    // Create JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      userId: user._id,
      role: user.role,
      teamId, // ✅ added
    });
  } catch (err) {
    console.error("❌ Login Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = {router, authMiddleware };
