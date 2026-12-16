const mongoose = require('mongoose');

/**
 * Connect to MongoDB using the provided URI.
 * @param {string} uri - MongoDB connection string.
 */
const connectDB = async (uri) => {
  const mongoUri = uri || process.env.MONGO_URI || 'mongodb://localhost:27017/air_travel_booking';
  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB Connected: ${conn.connection.host}`);
  return conn;
};

module.exports = connectDB;
