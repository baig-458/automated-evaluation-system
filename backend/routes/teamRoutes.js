const express = require("express");
const router = express.Router();
const Team = require("../models/team");
const User = require("../models/user");
const Submission = require("../models/submission");
const Evaluation = require("../models/evaluation");
const bcrypt = require("bcryptjs");

// ================= TEAM ROUTES =================

// ✅ Create a new team
router.post("/", async (req, res) => {
  try {
    const { teamName, leaderId, memberIds } = req.body;

    const newTeam = new Team({
      teamName,
      leader: leaderId,
      members: memberIds,
    });

    await newTeam.save();

    res.status(201).json({ message: "✅ Team registered successfully!", team: newTeam });
  } catch (err) {
    console.error("❌ Create Team Error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// ✅ Get all teams
router.get("/", async (req, res) => {
  try {
    const teams = await Team.find()
      .populate("leader")
      .populate("members");
    res.json(teams);
  } catch (err) {
    console.error("❌ Fetch Teams Error:", err.message, err.stack);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// ✅ Find team by user (either leader or member)
router.get("/by-user/:userId", async (req, res) => {
  try {
    const team = await Team.findOne({
      $or: [
        { leader: req.params.userId },
        { members: req.params.userId },
      ],
    })
      .populate("leader")
      .populate("members");

    if (!team) return res.status(404).json({ error: "No team found for this user" });
    res.json(team);
  } catch (err) {
    console.error("❌ Team Lookup Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ================= ADMIN TEAM ROUTES =================

// ✅ Rename Team
router.put("/:id", async (req, res) => {
  try {
    const { teamName } = req.body;
    if (!teamName) return res.status(400).json({ error: "Team name required" });

    const team = await Team.findByIdAndUpdate(req.params.id, { teamName }, { new: true });
    res.json(team);
  } catch (err) {
    console.error("❌ Rename Team Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Delete Team (and cascade delete)
router.delete("/:id/delete", async (req, res) => {
  try {
    const teamId = req.params.id;

    // Delete all submissions and evaluations for this team BEFORE deleting the team
    const teamSubmissions = await Submission.find({ team: teamId }).select("_id");
    const submissionIds = teamSubmissions.map((s) => s._id);

    await Evaluation.deleteMany({ submission: { $in: submissionIds } });
    await Submission.deleteMany({ team: teamId });
    await User.deleteMany({ team: teamId });
    await Team.findByIdAndDelete(teamId);

    res.json({ message: "✅ Team, members, submissions, and evaluations deleted" });
  } catch (err) {
    console.error("❌ Delete Team Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ======================
//   MEMBER ROUTES
// ======================

// 🔹 Update team member (with optional password reset)
router.put("/member/:id/update", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const updateData = { name, email };

    if (password && password.trim() !== "") {
      const hashed = await bcrypt.hash(password, 10);
      updateData.password = hashed;
    }

    const member = await User.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.json(member);
  } catch (err) {
    console.error("❌ Update Member Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// 🔹 Delete team member
router.delete("/member/:id/delete", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Member deleted" });
  } catch (err) {
    console.error("❌ Delete Member Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;