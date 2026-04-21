const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

const Feedback = require("./src/models/Feedback");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/student_feedback_system";
const CLIENT_DIST_PATH = path.join(__dirname, "dist");

app.use(cors());
app.use(express.json());
app.use(express.static(CLIENT_DIST_PATH));

function validateFeedbackPayload(payload) {
  const errors = [];
  const studentName = String(payload.studentName || "").trim();
  const courseName = String(payload.courseName || "").trim();
  const comments = String(payload.comments || "").trim();
  const rating = Number(payload.rating);

  if (!studentName) {
    errors.push("Student name is required.");
  }

  if (!courseName) {
    errors.push("Course name is required.");
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push("Rating must be an integer between 1 and 5.");
  }

  if (!comments) {
    errors.push("Comments are required.");
  }

  return {
    errors,
    sanitizedData: {
      studentName,
      courseName,
      rating,
      comments,
    },
  };
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/feedback", async (req, res, next) => {
  try {
    const { errors, sanitizedData } = validateFeedbackPayload(req.body);

    if (errors.length > 0) {
      return res.status(400).json({ message: "Validation failed.", errors });
    }

    const feedback = await Feedback.create(sanitizedData);
    return res.status(201).json({
      message: "Feedback submitted successfully.",
      feedback,
    });
  } catch (error) {
    return next(error);
  }
});

app.get("/feedback", async (_req, res, next) => {
  try {
    const feedback = await Feedback.find().sort({ createdAt: -1 });
    return res.json(feedback);
  } catch (error) {
    return next(error);
  }
});

app.delete("/feedback/:id", async (req, res, next) => {
  try {
    const deletedFeedback = await Feedback.findByIdAndDelete(req.params.id);

    if (!deletedFeedback) {
      return res.status(404).json({ message: "Feedback not found." });
    }

    return res.json({ message: "Feedback deleted successfully." });
  } catch (error) {
    return next(error);
  }
});

app.get(/.*/, (_req, res) => {
  res.sendFile(path.join(CLIENT_DIST_PATH, "index.html"));
});

app.use((error, _req, res, _next) => {
  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: "Invalid feedback ID." });
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({
      message: "Database validation failed.",
      errors: Object.values(error.errors).map((item) => item.message),
    });
  }

  console.error(error);
  return res.status(500).json({ message: "Internal server error." });
});

async function startServer() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB.");
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
