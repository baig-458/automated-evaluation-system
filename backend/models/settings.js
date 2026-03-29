const mongoose = require("mongoose");

const SettingsSchema = new mongoose.Schema({
  startDate: { type: Date, default: null },
  deadline: { type: Date, default: null },
  leaderboardPublished: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("Settings", SettingsSchema);
