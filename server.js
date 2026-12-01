/**
 * =============================================================================
 * INVENTORY MANAGEMENT BACKEND API - WEB DEV ASSIGNMENT 3
 * Student: Shourya Yadav | Roll No: 2501660027
 * =============================================================================
 * Entry point: server.js
 * Initializes MongoDB connection, starts Express HTTP listener, and handles
 * clean process termination.
 * =============================================================================
 */

require("dotenv").config();

const mongoose = require("mongoose");
const app = require("./src/app");
const connectDatabase = require("./src/config/db");

const SERVER_PORT = process.env.PORT || 5000;
let httpServer;

async function bootstrap() {
  try {
    await connectDatabase();
    httpServer = app.listen(SERVER_PORT, () => {
      console.log(`[Server] Inventory API listening on http://localhost:${SERVER_PORT}`);
      console.log(`[Author] Shourya Yadav | Roll No: 2501660027`);
    });
  } catch (err) {
    console.error("[Startup Error]", err.message);
    process.exit(1);
  }
}

async function handleExit(signal) {
  console.log(`\n[Server] Received ${signal}. Closing connections...`);
  if (httpServer) {
    httpServer.close(async () => {
      await mongoose.connection.close();
      console.log("[Server] HTTP & MongoDB connections closed cleanly.");
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on("SIGINT", () => handleExit("SIGINT"));
process.on("SIGTERM", () => handleExit("SIGTERM"));

bootstrap();
