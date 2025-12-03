const mongoose = require("mongoose");

// =====================
// USER MODEL
// =====================
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
});

const User = mongoose.model("User", userSchema);

// =====================
// ITR MODEL (UPDATED)
// =====================
const itrSchema = new mongoose.Schema({
  fullname: { type: String, required: true },
  email: { type: String, required: true },
  mobile: { type: String, required: true },
  pan: { type: String, required: true },
  income: { type: String, required: true },
  type: { type: String, required: true },
  finYear: { type: String, required: true },

  // ⭐ STORE FILE INSIDE MONGO DB
  fileName: String,
  fileData: Buffer,
  fileMimeType: String,

  createdAt: { type: Date, default: Date.now },
});

const ITR = mongoose.model("ITR", itrSchema);

module.exports = { User, ITR };
