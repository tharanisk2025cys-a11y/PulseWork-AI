
/* ======================================
   1. Load Environment Variables FIRST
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
const http = require("http");

/* ======================================
   3. Import Socket.IO Configuration
====================================== */

const { initializeSocket } = require("./config/socket");
const { logger, requestLogger } = require("./config/logger");

/* ======================================
   4. Import Database Configuration
====================================== */

const connectDB = require("./config/db");

/* ======================================
   5. Import API Routes
====================================== */

const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");
const aiRoutes = require("./routes/aiRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

/* ======================================
   6. Initialize Express Application
====================================== */

const app = express();

/* ======================================
   7. Security Middleware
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
   8. Request Parsing Middleware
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
   9. Welcome Route
====================================== */

app.get("/", (req, res) => {
  res.status(200).send("Welcome to PulseWorks AI Backend!");
});

/* ======================================
   10. Health Check Route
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
   11. API Routes
====================================== */

app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/ai", aiRoutes);

// Notification APIs
app.use("/api/notifications", notificationRoutes);

/* ======================================
   12. 404 Route Handler
====================================== */

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

/* ======================================
   13. Global Error Handler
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
   14. Create HTTP Server
====================================== */

const server = http.createServer(app);

/* ======================================
   15. Initialize Socket.IO
====================================== */

initializeSocket(server);

/* ======================================
   16. Start Server
====================================== */

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      logger.info("PulseWorks AI Backend Started", {
        port: PORT,
        clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
        socketIO: "enabled",
      });
    });
  } catch (error) {
    logger.error("Failed to start server", { error: error.message });
    process.exit(1);
  }
};

startServer();
