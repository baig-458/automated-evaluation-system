const express = require("express");
const router = express.Router();
const User = require("../models/user");
const bcrypt = require("bcryptjs");

// ======================
//   EVALUATOR ROUTES
// ======================

// 🔹 Get all pending evaluators (not yet approved)
router.get("/evaluators/pending", async (req, res) => {
  try {
    const evaluators = await User.find({ role: "evaluator", approved: false });
    res.json(evaluators);
  } catch (err) {
    console.error("❌ Pending Evaluators Fetch Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// 🔹 Approve an evaluator
router.put("/evaluator/:id/approve", async (req, res) => {
  try {
    const evaluator = await User.findByIdAndUpdate(
      req.params.id,
      { approved: true },
      { new: true }
    );

    if (!evaluator) {
      return res.status(404).json({ error: "Evaluator not found" });
    }

    res.json({ message: "✅ Evaluator approved successfully!", evaluator });
  } catch (err) {
    console.error("❌ Approve Evaluator Error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// 🔹 Get all approved evaluators
router.get("/evaluators/all", async (req, res) => {
  try {
    const evaluators = await User.find({ role: "evaluator", approved: true });
    res.json(evaluators);
  } catch (err) {
    console.error("❌ All Evaluators Fetch Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// 🔹 Reject (delete) evaluator
router.delete("/evaluator/:id/reject", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Evaluator rejected and removed" });
  } catch (err) {
    console.error("❌ Reject Evaluator Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// 🔹 Update evaluator (with optional password reset)
router.put("/evaluators/:id", async (req, res) => {
  try {
    const { name, email, address, phone, qualification, experience, password } = req.body;

    const updateData = { name, email, address, phone, qualification, experience };

    if (password && password.trim() !== "") {
      const hashed = await bcrypt.hash(password, 10);
      updateData.password = hashed;
    }

    const evaluator = await User.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.json(evaluator);
  } catch (err) {
    console.error("❌ Update Evaluator Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// 🔹 Delete evaluator
router.delete("/evaluator/:id/delete", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Evaluator deleted successfully" });
  } catch (err) {
    console.error("❌ Delete Evaluator Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});



module.exports = router;
