const express = require("express");
const router = express.Router();
const Submission = require("../models/submission");
const Evaluation = require("../models/evaluation");
const Settings = require("../models/settings");


// ================= SUBMISSION ROUTES =================

// ✅ Create a new submission
router.post("/", async (req, res) => {
  try {
    const { teamId, topic, description, videoLink, learningOutcomes } = req.body;

    const settings = await Settings.findOne();

    if (settings?.deadline) {
      if (new Date() > new Date(settings.deadline)) {
        return res.status(403).json({
          error: "Submission deadline has passed"
        });
      }
    }

    const newSubmission = new Submission({
      team: teamId,
      topic,
      description,
      videoLink,
      learningOutcomes
    });

    await newSubmission.save();

    res.status(201).json({
      message: "✅ Submission added successfully!",
      submission: newSubmission
    });
  } catch (err) {
    console.error("❌ Error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});



// ✅ Get all submissions
router.get("/", async (req, res) => {
  try {
    const submissions = await Submission.find().populate("team");
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Get submissions for a specific team (for TeamDashboard)
router.get("/team/:teamId", async (req, res) => {
    try {
        const submissions = await Submission.find({ team: req.params.teamId })
            .populate("assignedEvaluators", "name phone"); // ✅ only name + phone
        res.json(submissions);
    } catch (err) {
        console.error("❌ Team Submissions Fetch Error:", err);
        res.status(500).json({ error: "Server error" });
    }
});

// ================= ADMIN SUBMISSION ROUTES =================

// ✅ Get all submissions (admin view)
router.get("/admin/submissions", async (req, res) => {
  try {
    const submissions = await Submission.find()
      .populate("team", "teamName")
      .populate("assignedEvaluators", "name email");
    res.json(submissions);
  } catch (err) {
    console.error("❌ Submissions Fetch Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Assign single evaluator
router.post("/assign", async (req, res) => {
  try {
    const { submissionId, evaluatorId } = req.body;
    const submission = await Submission.findByIdAndUpdate(
      submissionId,
      { $addToSet: { assignedEvaluators: evaluatorId } },
      { new: true }
    ).populate("assignedEvaluators", "name email")
     .populate("team","teamName");

    res.json(submission);
  } catch (err) {
    console.error("❌ Assign Evaluator Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Assign multiple evaluators
router.put("/assign-submission/:submissionId", async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { evaluatorIds } = req.body; // array of evaluator IDs

    if (!Array.isArray(evaluatorIds) || evaluatorIds.length === 0) {
      return res.status(400).json({ error: "Evaluator IDs are required" });
    }

    const submission = await Submission.findByIdAndUpdate(
      submissionId,
      { assignedEvaluators: evaluatorIds },
      { new: true }
    ).populate("assignedEvaluators", "name email")
     .populate("team","teamName");

    if (!submission) {
      return res.status(404).json({ error: "Submission not found" });
    }

    res.json({ message: "✅ Evaluators assigned successfully!", submission });
  } catch (err) {
    console.error("❌ Assign Error:", err);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// ✅ Delete a submission (and related evaluations)
router.delete("/submission/:id/delete", async (req, res) => {
  try {
    const submissionId = req.params.id;

    // Delete evaluations first
    await Evaluation.deleteMany({ submission: submissionId });

    // Delete submission itself
    await Submission.findByIdAndDelete(submissionId);

    res.json({ message: "✅ Submission deleted" });
  } catch (err) {
    console.error("❌ Delete Submission Error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
