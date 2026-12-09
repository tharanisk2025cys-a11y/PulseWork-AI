const mongoose = require("mongoose");
const { logger } = require("./logger");

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env");
    }

    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    logger.info("MongoDB connected successfully using Mongoose", {
      host: conn.connection.host,
      database: conn.connection.name,
    });
  } catch (error) {
    logger.error("MongoDB connection error", { error: error.message });
    process.exit(1);
  }
};

module.exports = connectDB;
