const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const ITR = require("../models/ITR");  // 🟢 Ensure this model exists

const router = express.Router();

/* --------------------------------------------------
   🟢 USER SIGNUP ROUTE
-------------------------------------------------- */
router.post("/signup", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ msg: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ msg: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      email,
      phone,
      password: hashedPassword,
    });

    await newUser.save();

    return res.status(201).json({ msg: "Signup successful!" });
  } catch (err) {
    console.error("Signup Error:", err.message);
    return res.status(500).json({ msg: "Server error" });
  }
});

/* --------------------------------------------------
   🟣 USER LOGIN ROUTE
-------------------------------------------------- */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ msg: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ msg: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ msg: "Invalid email or password" });

    return res.json({
      msg: "Login successful!",
      name: user.name,
      email: user.email,
    });
  } catch (err) {
    console.error("Login Error:", err.message);
    return res.status(500).json({ msg: "Server error" });
  }
});

/* --------------------------------------------------
   🔵 SAVE ITR DATA (POST) — ⭐ NEW ⭐
-------------------------------------------------- */
router.post("/submit-itr", async (req, res) => {
  try {
    const { name, pan, email, phone, address, income } = req.body;

    if (!name || !pan || !email) {
      return res.status(400).json({ msg: "Required fields missing" });
    }

    const newITR = new ITR({
      name,
      pan,
      email,
      phone,
      address,
      income,
      createdAt: new Date(),
    });

    await newITR.save();
    return res.status(201).json({ msg: "ITR submitted successfully!" });

  } catch (err) {
    console.error("ITR Submit Error:", err.message);
    return res.status(500).json({ msg: "Error saving ITR data" });
  }
});

/* --------------------------------------------------
   🟡 GET ALL ITR REGISTERED DATA (GET) — ⭐ NEW ⭐
-------------------------------------------------- */
router.get("/get-itr-data", async (req, res) => {
  try {
    const data = await ITR.find().sort({ createdAt: -1 }); // latest first
    return res.json(data);
  } catch (err) {
    console.error("ITR Fetch Error:", err.message);
    return res.status(500).json({ msg: "Error fetching ITR data" });
  }
});

module.exports = router;
