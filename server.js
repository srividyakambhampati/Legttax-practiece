require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const path = require("path");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Multer (memory storage)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// MongoDB Connection
mongoose
  .connect(
    process.env.MONGO_URI ||
      "mongodb+srv://user:2PfLTfJ01t4Xelii@cluster0.8cyg5ps.mongodb.net/LegttaxPractice?retryWrites=true&w=majority",
    { useNewUrlParser: true, useUnifiedTopology: true }
  )
  .then(() => console.log("✅ MongoDB Connected Successfully"))
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// Serve Frontend
app.use(
  express.static(path.join(__dirname, "doobhtml-14", "doobhtml-14", "doob"))
);

// API Test
app.get("/api/test", (req, res) => {
  res.json({ message: "Backend API working fine ✅" });
});

// Models
const models = require("./models/User");
const User = models.User || models;
const ITR = models.ITR || require("./models/ITR");

// -------------------------------
// USER SIGNUP
// -------------------------------
app.post("/api/signup", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !phone || !password)
      return res.status(400).json({ msg: "All fields required" });

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ msg: "Email already registered" });

    const user = new User({ name, email, phone, password });
    await user.save();

    console.log("🆕 User signed up:", email);
    return res.status(201).json({ success: true, msg: "Signup successful" });
  } catch (err) {
    console.error("❌ Error saving user:", err.message);
    return res.status(500).json({ msg: err.message });
  }
});

// -------------------------------
// USER LOGIN
// -------------------------------
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ msg: "Email and password required" });

    const user = await User.findOne({ email, password });
    if (!user) return res.status(401).json({ msg: "Invalid credentials" });

    console.log("✅ User logged in:", email);
    return res.json({ success: true, msg: "Login successful" });
  } catch (err) {
    console.error("❌ Login error:", err.message);
    return res.status(500).json({ msg: err.message });
  }
});

// -------------------------------
// ADMIN LOGIN
// -------------------------------
app.post("/api/admin/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res
      .status(400)
      .json({ success: false, message: "Email and password required" });

  if (password === "admin123") {
    const token = "admintoken-" + Date.now();

    console.log(`✅ Admin logged in: ${email}`);
    return res.json({
      success: true,
      token,
      message: `Admin login successful for ${email}`,
    });
  }

  return res.status(401).json({ success: false, message: "Invalid admin password" });
});

// -------------------------------
// HELPER: SAVE ITR
// -------------------------------
async function saveItrFromRequest(req, res) {
  const body = req.body || {};
  const fullname = body.fullname || body.name || body.fullName;

  if (!fullname || !body.email || !body.mobile || !body.pan || !body.type) {
    return res.status(400).json({ msg: "All ITR fields are required." });
  }

  try {
    const itrDoc = {
      fullname,
      email: body.email,
      mobile: body.mobile,
      pan: body.pan,
      income: body.income || "0",
      type: body.type,
      finYear: body.finYear,
      createdAt: new Date(),
    };

    if (req.file && req.file.buffer) {
      itrDoc.fileName = req.file.originalname;
      itrDoc.fileData = req.file.buffer;
      itrDoc.fileMimeType = req.file.mimetype;
    }

    const form = new ITR(itrDoc);
    await form.save();

    console.log(
      "📝 New ITR Filing:",
      fullname,
      body.email,
      body.mobile,
      req.file ? req.file.originalname : "no-file"
    );
    return res
      .status(201)
      .json({ success: true, msg: "ITR Filing Successful", id: form._id });
  } catch (err) {
    console.error("❌ ITR Filing Error:", err.message);
    return res.status(500).json({ msg: "Error filing ITR: " + err.message });
  }
}

// -------------------------------
// USER ITR SUBMIT ROUTES
// -------------------------------
app.post("/api/submit-itr", upload.single("document"), saveItrFromRequest);
app.post("/api/itrfile", upload.single("itrFile"), saveItrFromRequest);

// -------------------------------
// USER GET ALL ITR DATA
// -------------------------------
app.get("/api/get-itr-data", async (req, res) => {
  try {
    const data = await ITR.find().sort({ createdAt: -1 }).select("-fileData");
    res.json(data);
  } catch (err) {
    console.error("❌ Error fetching ITR data:", err.message);
    res.status(500).json({ msg: "Server error fetching ITR data" });
  }
});

// -------------------------------
// USER DOWNLOAD FILE
// -------------------------------
app.get("/api/download/:id", async (req, res) => {
  try {
    const doc = await ITR.findById(req.params.id);
    if (!doc || !doc.fileData) return res.status(404).send("File not found");

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${doc.fileName || "document"}"`
    );
    res.contentType(doc.fileMimeType || "application/octet-stream");
    res.send(doc.fileData);
  } catch (err) {
    console.error("❌ Download Error:", err.message);
    res.status(500).send("Error fetching file");
  }
});

// -----------------------------------------------------------
// 🔥🔥 ADMIN ROUTES ADDED BELOW (DASHBOARD WORKS NOW)
// -----------------------------------------------------------

// -------------------------------
// ADMIN GET ALL ITR DATA
// -------------------------------
app.get("/api/admin/itr", async (req, res) => {
  try {
    const data = await ITR.find().sort({ createdAt: -1 });
    res.json(data);
  } catch (err) {
    console.error("❌ Admin ITR Fetch Error:", err.message);
    res.status(500).json({ success: false, message: "Unable to fetch ITR data" });
  }
});

// -------------------------------
// ADMIN DOWNLOAD FILE
// -------------------------------
app.get("/api/admin/download/:id", async (req, res) => {
  try {
    const doc = await ITR.findById(req.params.id);
    if (!doc || !doc.fileData) return res.status(404).send("File not found");

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${doc.fileName || "document"}"`
    );
    res.contentType(doc.fileMimeType || "application/octet-stream");
    res.send(doc.fileData);
  } catch (err) {
    console.error("❌ Admin Download Error:", err.message);
    res.status(500).send("Error downloading file");
  }
});

// -----------------------------------------------------------
// FALLBACK ROUTE FOR FRONTEND
// -----------------------------------------------------------
app.use((req, res) => {
  res.sendFile(
    path.join(__dirname, "doobhtml-14", "doobhtml-14", "doob", "index.html")
  );
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Open: http://localhost:${PORT}`);
});
