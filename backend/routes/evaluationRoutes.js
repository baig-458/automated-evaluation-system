const express = require("express");
const router = express.Router();
const Evaluation = require("../models/evaluation");
const Submission = require("../models/submission");
const User = require("../models/user");
const { authMiddleware } = require("./authRoutes");
const mongoose = require("mongoose");
const Settings = require("../models/settings");

// ================= CREATE EVALUATION =================
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { submissionId, scores = {}, comments } = req.body;
    const evaluatorId = req.user.id;

    if (!submissionId) {
      return res.status(400).json({ error: "Missing submissionId" });
    }

    // Normalize scores (ensure consistent keys)
    const normalizedScores = {
      relevance: Number(scores.relevance) || 0,
      innovation: Number(scores.innovation) || 0,
      clarity: Number(scores.clarity) || 0,
      depth: Number(scores.depth) || 0,
      engagement: Number(scores.engagement) || 0,
      technology: Number(scores.technology) || 0,
      scalability: Number(scores.scalability) || 0,
      ethics: Number(scores.ethics) || 0,
      application: Number(scores.application) || 0,
      video: Number(scores.video ?? scores.videoQuality) || 0,
    };

    const evaluator = await User.findById(evaluatorId);
    if (!evaluator || evaluator.role !== "evaluator" || !evaluator.approved) {
      return res.status(403).json({ error: "Evaluator not approved or not valid" });
    }

    const submission = await Submission.findById(submissionId);
    if (!submission) return res.status(404).json({ error: "Submission not found" });

    if (!submission.assignedEvaluators.includes(evaluatorId)) {
      return res.status(403).json({ error: "Evaluator not assigned to this submission" });
    }

    const newEvaluation = new Evaluation({
      submission: submissionId,
      evaluator: evaluatorId,
      scores: normalizedScores,
      comments,
    });

    await newEvaluation.save();

    res.status(201).json({ message: "✅ Evaluation submitted successfully!", evaluation: newEvaluation });
  } catch (err) {
    console.error("❌ Error while saving evaluation:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// ================= ASSIGNED SUBMISSIONS =================
router.get("/evaluator/:evaluatorId/assigned", async (req, res) => {
  try {
    const submissions = await Submission.find({ assignedEvaluators: req.params.evaluatorId })
      .populate("team", "teamName");

    const evaluated = await Evaluation.find({ evaluator: req.params.evaluatorId }).select("submission");
    const evaluatedSubmissionIds = evaluated.map(e => e.submission.toString());

    const pendingSubmissions = submissions.filter(
      s => !evaluatedSubmissionIds.includes(s._id.toString())
    );

    res.json(pendingSubmissions);
  } catch (err) {
    console.error("❌ Assigned Submissions Fetch Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ================= GET EVALUATIONS =================
// ================= MY EVALUATIONS =================
router.get("/my-evaluations", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "evaluator") {
      return res.status(403).json({ error: "Access denied" });
    }

    const evaluatorId = new mongoose.Types.ObjectId(req.user.id);

    const evaluations = await Evaluation.find({ evaluator: evaluatorId })
      .populate({
        path: "submission",
        populate: { path: "team", select: "teamName" },
      })
      .lean();

    res.json(evaluations);
  } catch (err) {
    console.error("❌ My Evaluations Fetch Error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});



// ================= UPDATE EVALUATION =================
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { scores = {}, comments } = req.body;

    const evaluation = await Evaluation.findById(id);
    if (!evaluation) return res.status(404).json({ error: "Evaluation not found" });

    // Normalize keys
    const normalizedScores = {
      ...evaluation.scores,
      relevance: Number(scores.relevance ?? evaluation.scores.relevance) || 0,
      innovation: Number(scores.innovation ?? evaluation.scores.innovation) || 0,
      clarity: Number(scores.clarity ?? evaluation.scores.clarity) || 0,
      depth: Number(scores.depth ?? evaluation.scores.depth) || 0,
      engagement: Number(scores.engagement ?? evaluation.scores.engagement) || 0,
      technology: Number(scores.technology ?? evaluation.scores.technology) || 0,
      scalability: Number(scores.scalability ?? evaluation.scores.scalability) || 0,
      ethics: Number(scores.ethics ?? evaluation.scores.ethics) || 0,
      application: Number(scores.application ?? evaluation.scores.application) || 0,
      video: Number(scores.video ?? scores.videoQuality ?? evaluation.scores.video) || 0,
    };

    evaluation.scores = normalizedScores;

    if (comments !== undefined) evaluation.comments = comments;

    await evaluation.save();
    res.json({ message: "✅ Evaluation updated successfully", evaluation });
  } catch (err) {
    console.error("❌ Update Evaluation Error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// ================= DELETE EVALUATION =================
router.delete("/:id", async (req, res) => {
  try {
    const evaluation = await Evaluation.findByIdAndDelete(req.params.id);
    if (!evaluation) return res.status(404).json({ error: "Evaluation not found" });

    res.json({ message: "🗑️ Evaluation deleted successfully" });
  } catch (err) {
    console.error("❌ Delete Evaluation Error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});


// ================= LEADERBOARD =================
router.get("/leaderboard", async (req, res) => {
  try {
    // 🔹 1. Read settings
    const settings = await Settings.findOne();

    // 🔹 2. If leaderboard not published, stop here
    if (!settings || settings.leaderboardPublished !== true) {
      return res.json({
        published: false,
        message: "Leaderboard has not been published yet",
      });
    }

    // 🔹 3. Existing logic (UNCHANGED)
    const evaluations = await Evaluation.find().populate({
      path: "submission",
      populate: { path: "team" },
    });

    const weights = {
      relevance: 5,
      innovation: 15,
      clarity: 10,
      depth: 5,
      engagement: 25,
      technology: 5,
      scalability: 10,
      ethics: 5,
      application: 10,
      video: 10,
    };

    const teamScores = {};

    evaluations.forEach((evaluation) => {
      if (!evaluation.submission || !evaluation.submission.team) return;

      const teamId = evaluation.submission.team._id.toString();
      const teamName = evaluation.submission.team.teamName;

      let weightedTotal = 0;
      for (let [key, weight] of Object.entries(weights)) {
        const val = evaluation.scores?.[key] || 0;
        weightedTotal += (val / 10) * weight;
      }

      if (!teamScores[teamId]) {
        teamScores[teamId] = { teamName, total: 0, count: 0 };
      }

      teamScores[teamId].total += weightedTotal;
      teamScores[teamId].count += 1;
    });

    const leaderboard = Object.entries(teamScores).map(
      ([teamId, { teamName, total, count }]) => ({
        teamId,
        teamName,
        averageScore: total / count,
      })
    );

    leaderboard.sort((a, b) => b.averageScore - a.averageScore);

    res.json({
      published: true,
      leaderboard,
    });
  } catch (err) {
    console.error("❌ Leaderboard Error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// ================= FEEDBACK =================
router.get("/feedback/:teamId", async (req, res) => {
  try {
    const submissions = await Submission.find({ team: req.params.teamId });
    const evaluations = await Evaluation.find({
      submission: { $in: submissions.map(s => s._id) },
    }).populate("evaluator", "name email");

    res.json({ submissions, evaluations });
  } catch (err) {
    console.error("❌ Feedback Fetch Error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// ================= ADMIN GET ALL =================
router.get("/admin/all", async (req, res) => {
  try {
    const evaluations = await Evaluation.find()
      .populate({ path: "submission", populate: { path: "team", select: "teamName" } })
      .populate("evaluator", "name email");

    res.json(evaluations);
  } catch (err) {
    console.error("❌ Admin Evaluations Fetch Error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

module.exports = router;
