const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ["admin", "evaluator", "teamMember"], required: true },
  team: { type: mongoose.Schema.Types.ObjectId, ref: "Team" },
  isLeader: { type: Boolean, default: false },
  approved: { type: Boolean, default: false }, // only for evaluators
  address: String,
  phone: String,
  qualification: String,
  experience: String,
});

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model("User", userSchema);
