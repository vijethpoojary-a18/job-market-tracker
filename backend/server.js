const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cron = require("node-cron");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.log("❌ MongoDB error:", err));

// Job Schema
const jobSchema = new mongoose.Schema({
  skill: String,
  jobs: Number,
  fetchedAt: { type: Date, default: Date.now }
});
const Job = mongoose.model("Job", jobSchema);

const SKILLS = ["React", "Python", "SQL", "Node.js", "Machine Learning", "Java", "AWS", "Excel"];

// Fetch and save jobs from API
const fetchAndSaveJobs = async () => {
  console.log("⏳ Fetching job data...");
  try {
    const results = await Promise.all(
      SKILLS.map(async (skill) => {
        const response = await axios.get(
          `https://jsearch.p.rapidapi.com/search?query=${skill}+developer+jobs&page=1&num_pages=1`,
          {
            headers: {
              "x-rapidapi-key": process.env.RAPIDAPI_KEY,
              "x-rapidapi-host": "jsearch.p.rapidapi.com",
            },
          }
        );
        return { skill, jobs: response.data.data ? response.data.data.length * 100 : 0 };
      })
    );

    await Job.deleteMany({});
    await Job.insertMany(results);
    console.log("✅ Job data saved to MongoDB!");
  } catch (err) {
    console.log("❌ Fetch error:", err.message);
  }
};

// API Route
app.get("/api/jobs", async (req, res) => {
  try {
    const jobs = await Job.find({});
    if (jobs.length === 0) {
      await fetchAndSaveJobs();
      const freshJobs = await Job.find({});
      return res.json(freshJobs);
    }
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// Auto fetch every 24 hours
cron.schedule("0 0 * * *", fetchAndSaveJobs);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));