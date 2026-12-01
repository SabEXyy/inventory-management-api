/**
 * =============================================================================
 * INVENTORY MANAGEMENT BACKEND API - WEB DEV ASSIGNMENT 3
 * Student: Shourya Yadav | Roll No: 2501660027
 * =============================================================================
 * Not Found Middleware: src/middleware/notFound.js
 * =============================================================================
 */

function notFoundHandler(req, res, next) {
  res.status(404);
  next(new Error(`Endpoint does not exist: ${req.originalUrl}`));
}

module.exports = notFoundHandler;
