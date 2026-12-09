const fs = require("fs");
const path = require("path");
const winston = require("winston");

const logsDir = path.join(__dirname, "..", "logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const { combine, timestamp, printf, colorize, errors, json } = winston.format;

const consoleFormat = printf(
  ({ level, message, timestamp: ts, stack, ...meta }) => {
    const metaKeys = Object.keys(meta);
    const metaStr = metaKeys.length ? ` ${JSON.stringify(meta)}` : "";
    return `${ts} [${level}]: ${stack || message}${metaStr}`;
  }
);

const baseFormat = combine(
  timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  errors({ stack: true }),
  json()
);

// 1. General Application Logger (error.log + combined.log)
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  defaultMeta: { service: "pulseworks-backend" },
  format: baseFormat,
  transports: [
    new winston.transports.File({
      filename: path.join(logsDir, "error.log"),
      level: "error",
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: path.join(logsDir, "combined.log"),
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    }),
  ],
});

// 2. Dedicated HTTP Access Logger (http.log)
const httpLogger = winston.createLogger({
  level: "http",
  defaultMeta: { service: "pulseworks-backend", logType: "http" },
  format: baseFormat,
  transports: [
    new winston.transports.File({
      filename: path.join(logsDir, "http.log"),
      level: "http",
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: path.join(logsDir, "combined.log"),
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    }),
  ],
});

// 3. Dedicated Security & Business Audit Logger (audit.log)
const auditLogger = winston.createLogger({
  level: "info",
  defaultMeta: { service: "pulseworks-backend", logType: "audit" },
  format: baseFormat,
  transports: [
    new winston.transports.File({
      filename: path.join(logsDir, "audit.log"),
      level: "info",
      maxsize: 10 * 1024 * 1024,
      maxFiles: 10,
    }),
    new winston.transports.File({
      filename: path.join(logsDir, "combined.log"),
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    }),
  ],
});

if (process.env.NODE_ENV !== "production") {
  const devConsoleTransport = new winston.transports.Console({
    format: combine(
      colorize(),
      timestamp({ format: "HH:mm:ss" }),
      errors({ stack: true }),
      consoleFormat
    ),
  });

  logger.add(devConsoleTransport);
  httpLogger.add(devConsoleTransport);
  auditLogger.add(devConsoleTransport);
}

// Express middleware to log every HTTP request to http.log (and errors to error.log)
const requestLogger = (req, res, next) => {
  const start = Date.now();

  res.on("finish", () => {
    const durationMs = Date.now() - start;
    const meta = {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      durationMs,
      userId: req.user?.id || null,
      role: req.user?.role || null,
      ip: req.ip,
      userAgent: req.get("user-agent") || null,
    };

    httpLogger.http(`${req.method} ${req.originalUrl} ${res.statusCode}`, meta);

    if (res.statusCode >= 500) {
      logger.error(`${req.method} ${req.originalUrl} failed`, meta);
    }
  });

  next();
};

// Helper for recording structured audit events to audit.log
const logAudit = ({
  action,
  actorId = null,
  actorRole = null,
  targetType = null,
  targetId = null,
  status = "SUCCESS",
  details = "",
  ip = null,
  meta = {},
}) => {
  auditLogger.info(action, {
    action,
    actorId,
    actorRole,
    targetType,
    targetId,
    status,
    details,
    ip,
    ...meta,
  });
};

module.exports = {
  logger,
  httpLogger,
  auditLogger,
  requestLogger,
  logAudit,
};
