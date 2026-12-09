const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { logger, logAudit } = require("../config/logger");

// Verify authentication using Bearer token (per-tab) or HttpOnly cookie
exports.protect = async (req, res, next) => {
  try {
    if (!process.env.JWT_SECRET) {
      logger.error("JWT_SECRET is missing in .env");

      return res.status(500).json({
        success: false,
        message: "Server authentication configuration error",
      });
    }

    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : null;

    const token = bearerToken || req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // Verify the JWT signature and expiration
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Always get the latest role and account status from MongoDB
    const user = await User.findById(decoded.id).select("_id role isActive");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found",
      });
    }

    if (!user.isActive) {
      logger.warn("Inactive user attempted access", {
        userId: user._id.toString(),
      });
      logAudit({
        action: "AUTH_INACTIVE_ACCOUNT",
        actorId: user._id.toString(),
        actorRole: user.role,
        status: "DENIED",
        details: "Inactive account attempted authenticated request",
        ip: req.ip,
      });
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    req.user = {
      id: user._id.toString(),
      role: user.role,
    };

    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      logger.warn("Invalid or expired JWT token", { error: error.message });
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    logger.error("Authentication middleware error", { error: error.message });

    return res.status(500).json({
      success: false,
      message: "Authentication verification failed",
    });
  }
};

// Check user role authorization
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      logger.warn("Unauthorized route access attempt", {
        userId: req.user?.id || null,
        role: req.user?.role || null,
        requiredRoles: roles,
        path: req.originalUrl,
      });
      logAudit({
        action: "ACCESS_DENIED",
        actorId: req.user?.id || null,
        actorRole: req.user?.role || null,
        status: "DENIED",
        details: `Denied access to ${req.originalUrl}; required roles: ${roles.join(", ")}`,
        ip: req.ip,
      });
      return res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action",
      });
    }

    next();
  };
};
