const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const cookie = require("cookie");
const { logger } = require("./logger");

let io;

function initializeSocket(server) {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true,
      methods: ["GET", "POST"],
    },
  });

  // 1. Authenticate Socket Connections (per-tab handshake auth token first, cookie fallback)
  io.use((socket, next) => {
    try {
      let token = socket.handshake.auth?.token;

      if (!token && socket.handshake.headers?.authorization) {
        const authHeader = socket.handshake.headers.authorization;
        if (authHeader.startsWith("Bearer ")) {
          token = authHeader.split(" ")[1];
        }
      }

      if (!token && socket.handshake.headers?.cookie) {
        const cookies = cookie.parse(socket.handshake.headers.cookie);
        token = cookies.token;
      }

      if (!token) {
        return next(new Error("Authentication required"));
      }

      if (!process.env.JWT_SECRET) {
        return next(new Error("Server authentication configuration error"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (!decoded.id || !decoded.role) {
        return next(new Error("Invalid authentication token"));
      }

      socket.user = {
        id: String(decoded.id),
        role: decoded.role,
      };

      next();
    } catch (error) {
      logger.warn("Socket authentication failed", { error: error.message });
      next(new Error("Invalid or expired authentication"));
    }
  });

  // 2. Handle Authenticated Connections
  io.on("connection", (socket) => {
    const { id, role } = socket.user;

    logger.info("Socket connected", { userId: id, role, socketId: socket.id });

    // Private per-user room
    socket.join(`user:${id}`);

    // Global room for common announcements
    socket.join("all-users");

    if (role === "admin") {
      socket.join("admins");
    }

    if (role === "manager") {
      socket.join("task-managers");
    }

    socket.on("disconnect", (reason) => {
      logger.info("Socket disconnected", {
        userId: id,
        role,
        socketId: socket.id,
        reason,
      });
    });
  });

  logger.info("Socket.IO authentication and rooms initialized");

  return io;
}

function getIO() {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }

  return io;
}

module.exports = {
  initializeSocket,
  getIO,
};
