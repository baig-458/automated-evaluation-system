const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  topic: String,
  description: String,
  videoLink: String,
  learningOutcomes: String,
  submissionDate: { type: Date, default: Date.now },
  status: { type: String, default: 'pending' },
  assignedEvaluators: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }] // ✅ new field
});

module.exports = mongoose.model('Submission', submissionSchema);
