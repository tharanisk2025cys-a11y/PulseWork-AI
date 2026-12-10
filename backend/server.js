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

const http = require("http");

const { initializeSocket } = require("./config/socket");
const { logger } = require("./config/logger");
const connectDB = require("./config/db");

/* ======================================
   3. Import Express Application
====================================== */

const app = require("./app");

/* ======================================
   4. Create HTTP Server
====================================== */

const server = http.createServer(app);

/* ======================================
   5. Initialize Socket.IO
====================================== */

initializeSocket(server);

/* ======================================
   6. Start Server
====================================== */

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, "0.0.0.0", () => {
      logger.info("PulseWorks AI Backend Started", {
        port: PORT,
        clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
        socketIO: "enabled",
      });

      console.log(`Backend running on port ${PORT}`);
    });
  } catch (error) {
    logger.error("Failed to start server", {
      error: error.message,
    });

    console.error("Failed to start backend:", error.message);
    process.exit(1);
  }
};

startServer();