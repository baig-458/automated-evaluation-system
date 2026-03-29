const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true, // sender cannot be null
  },
  receiver: {
    type: String, // "admin" is a string for now
    required: true, // receiver cannot be null
  },
  message: {
    type: String,
    required: true, // message cannot be empty
    minlength: 1,
  },
  timestamp: {
    type: Date,
    default: Date.now, // set timestamp
  },
});

module.exports = mongoose.model("Chat", chatSchema);
