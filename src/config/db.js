/**
 * =============================================================================
 * INVENTORY MANAGEMENT BACKEND API - WEB DEV ASSIGNMENT 3
 * Student: Shourya Yadav | Roll No: 2501660027
 * =============================================================================
 * Database connector: src/config/db.js
 * =============================================================================
 */

const mongoose = require("mongoose");

async function connectDatabase() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("Environment variable MONGO_URI is not configured in .env");
  }

  await mongoose.connect(uri);
  console.log("[Database] Connected to MongoDB instance.");
}

module.exports = connectDatabase;
