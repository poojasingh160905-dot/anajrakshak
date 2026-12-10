const mongoose = require('mongoose');

let isConnected = false;
let lastError = null;
let lastAttemptAt = 0;
const RETRY_COOLDOWN_MS = 60000;

const connectDB = async () => {
  if (isConnected || mongoose.connection.readyState === 1) {
    isConnected = true;
    return true;
  }

  const now = Date.now();
  if (lastAttemptAt && now - lastAttemptAt < RETRY_COOLDOWN_MS) {
    return false;
  }
  lastAttemptAt = now;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    lastError = 'MONGODB_URI not configured; using seeded in-memory data store.';
    return false;
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000,
    });
    isConnected = true;
    lastError = null;
    console.log(`✔ MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    isConnected = false;
    lastError = error.message;
    console.warn(`ℹ MongoDB unavailable (${error.message}). Running with seeded demonstration data store.`);
    return false;
  }
};

const getDBStatus = () => ({
  connected: mongoose.connection.readyState === 1,
  mode: mongoose.connection.readyState === 1 ? 'mongodb' : 'memory-fallback',
  host: mongoose.connection.host || 'In-Memory Store',
  note: lastError,
});

module.exports = { connectDB, getDBStatus };
