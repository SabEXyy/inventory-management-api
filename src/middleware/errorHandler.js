/**
 * =============================================================================
 * INVENTORY MANAGEMENT BACKEND API - WEB DEV ASSIGNMENT 3
 * Student: Shourya Yadav | Roll No: 2501660027
 * =============================================================================
 * Error Handling Middleware: src/middleware/errorHandler.js
 * =============================================================================
 */

function globalErrorHandler(err, req, res, next) {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || "Unexpected server error";

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    statusCode = 400;
    message = "Invalid JSON syntax in request payload";
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "Duplicate SKU detected; SKU must be unique";
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = "Malformed identifier or field value";
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" ? { stack: err.stack } : {})
  });
}

module.exports = globalErrorHandler;
