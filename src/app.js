/**
 * =============================================================================
 * INVENTORY MANAGEMENT BACKEND API - WEB DEV ASSIGNMENT 3
 * Student: Shourya Yadav | Roll No: 2501660027
 * =============================================================================
 * Express application configuration: src/app.js
 * =============================================================================
 */

const express = require("express");
const mongoose = require("mongoose");
const productRouter = require("./routes/productRoutes");
const notFoundHandler = require("./middleware/notFound");
const globalErrorHandler = require("./middleware/errorHandler");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.status(200).json({
    service: "Inventory & Stock Management REST API",
    student: "Shourya Yadav",
    rollNo: "2501660027",
    status: "operational",
    routes: {
      health: "/api/health",
      products: "/api/products",
      lowStockReport: "/api/products/low-stock",
      categorySummary: "/api/products/summary"
    }
  });
});

app.get("/api/health", (req, res) => {
  const states = ["disconnected", "connected", "connecting", "disconnecting"];
  res.status(200).json({
    ok: true,
    dbStatus: states[mongoose.connection.readyState] || "unknown",
    uptimeSeconds: Math.round(process.uptime()),
    checkedAt: new Date().toISOString()
  });
});

app.use("/api/products", productRouter);

app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;
