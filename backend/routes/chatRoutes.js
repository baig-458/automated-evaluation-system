const express = require("express");
const router = express.Router();
const Chat = require("../models/chat");
const User = require("../models/user");
const { authMiddleware } = require("./authRoutes");

// ======================
// Team Member Routes
// ======================

// 🔹 Send message (team → admin OR admin → team)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { message, receiverId } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const senderId = req.user.id;

    let finalReceiverId = receiverId;

    // 👇 If sender is NOT admin, force receiver to be admin
    if (req.user.role !== "admin") {
      finalReceiverId = process.env.ADMIN_ID || "68b88a0818db21eb8941d5b5"; 
    }

    if (!finalReceiverId) {
      return res.status(400).json({ error: "Receiver is required" });
    }

    const chat = new Chat({
      sender: senderId,
      receiver: finalReceiverId,
      message,
    });

    await chat.save();
    res.status(201).json({ message: "✅ Message sent!", chat });
  } catch (err) {
    console.error("❌ Chat Send Error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// 🔹 Get my chats (team member ↔ admin)
router.get("/my", authMiddleware, async (req, res) => {
  try {
    const chats = await Chat.find({
      $or: [{ sender: req.user.id }, { receiver: req.user.id }],
    })
      .populate("sender", "name _id")
      .populate("receiver", "name _id")
      .sort({ timestamp: 1 });

    res.json(chats);
  } catch (err) {
    console.error("❌ My Chats Fetch Error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// ======================
// Admin Routes
// ======================

// 🔹 Fetch all chats for a specific team
const Team = require("../models/team");

router.get("/team/:teamId", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Access denied" });
    }

    const team = await Team.findById(req.params.teamId).populate("members", "_id name");
    if (!team) return res.status(404).json({ error: "Team not found" });

    const memberIds = team.members.map(m => m._id);

    const chats = await Chat.find({
      $or: [
        { sender: { $in: memberIds }, receiver: req.user.id },
        { sender: req.user.id, receiver: { $in: memberIds } },
      ],
    })
      .populate("sender", "name email")
      .populate("receiver", "name email")
      .sort({ timestamp: 1 });

    res.json(chats);
  } catch (err) {
    console.error("❌ Admin Fetch Team Chats Error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// 🔹 Fetch chats between admin and a specific member
router.get("/member/:memberId", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Access denied" });
    }

    const { memberId } = req.params;
    const chats = await Chat.find({
      $or: [
        { sender: memberId, receiver: req.user.id },
        { sender: req.user.id, receiver: memberId }
      ],
    })
      .populate("sender", "name _id")
      .populate("receiver", "name _id")
      .sort({ timestamp: 1 });

    res.json(chats);
  } catch (err) {
    console.error("❌ Admin Member Chats Fetch Error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

module.exports = router;