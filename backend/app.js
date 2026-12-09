
/* ======================================
   1. Load Environment Variables
====================================== */

const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, ".env"),
});

/* ======================================
   2. Import Dependencies
====================================== */

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const { logger, requestLogger } = require("./config/logger");

/* ======================================
   3. Import API Routes
====================================== */

const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");
const aiRoutes = require("./routes/aiRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

/* ======================================
   4. Initialize Express Application
====================================== */

const app = express();

/* ======================================
   5. Security Middleware
====================================== */

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
);

/* ======================================
   6. Request Parsing Middleware
====================================== */

app.use(express.json({ limit: "1mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

app.use(cookieParser());
app.use(requestLogger);

/* ======================================
   7. Welcome Route
====================================== */

app.get("/", (req, res) => {
  res.status(200).send("Welcome to PulseWorks AI Backend!");
});

/* ======================================
   8. Health Check Route
====================================== */

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "PulseWorks AI Backend is running!",
    database:
      mongoose.connection.readyState === 1
        ? "connected"
        : "disconnected",
    socketIO: "enabled",
  });
});

/* ======================================
   9. API Routes
====================================== */

app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/notifications", notificationRoutes);

/* ======================================
   10. 404 Route Handler
====================================== */

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

/* ======================================
   11. Global Error Handler
====================================== */

app.use((err, req, res, next) => {
  logger.error("Unhandled server error", {
    error: err.message,
    stack: err.stack,
    url: req.originalUrl,
  });

  if (res.headersSent) {
    return next(err);
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

/* ======================================
   12. Export Express Application
====================================== */

module.exports = app;
