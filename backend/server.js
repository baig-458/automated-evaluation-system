const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
const PORT = 5000;

// Middleware
app.use(bodyParser.json());
app.use(cors());

// MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/automated_evaluation_system", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB Connected"))
.catch(err => console.error("❌ MongoDB connection error:", err));

// Basic route for testing
app.get('/', (req, res) => {
    res.send("Backend is running 🚀");
});     

// 🚀 Create a default admin if not exists
async function createDefaultAdmin() {
    try {
        const existingAdmin = await User.findOne({ role: "admin" });
        if (!existingAdmin) {
            const defaultAdmin = new User({
                name: "System Admin",
                email: "admin@system.com",
                password: "admin123", // in production, always hash!
                role: "admin",
                approved: true
            });
            await defaultAdmin.save();
            console.log("✅ Default Admin created: email=admin@system.com | password=admin123");
        } else {
            console.log("ℹ️ Admin already exists, skipping default admin creation.");
        }
    } catch (err) {
        console.error("❌ Error creating default admin:", err);
    }
}

// Import with destructuring
const { router: authRoutes, authMiddleware } = require("./routes/authRoutes");

// Other routes stay the same
const teamRoutes = require("./routes/teamRoutes");
const submissionRoutes = require("./routes/submissionRoutes");
const evaluationRoutes = require("./routes/evaluationRoutes");
const adminRoutes = require("./routes/adminRoutes");
const chatRoutes = require("./routes/chatRoutes");
const settingsRoutes = require("./routes/settings");

// Mount routers
app.use("/api/auth", authRoutes);   // 👈 all login/register under /api/auth
app.use("/api/teams", teamRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/evaluations", evaluationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/settings", settingsRoutes);


// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
