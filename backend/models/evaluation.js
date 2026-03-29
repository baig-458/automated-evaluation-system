const mongoose = require('mongoose');

const evaluationSchema = new mongoose.Schema({
  submission: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission' },
  evaluator: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  scores: {
    relevance: Number,
    innovation: Number,
    clarity: Number,
    depth: Number,
    engagement: Number,
    technology: Number,
    scalability: Number,
    ethics: Number,
    application: Number,
    video: Number
  },
  comments: String,
  evaluationDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Evaluation', evaluationSchema);
