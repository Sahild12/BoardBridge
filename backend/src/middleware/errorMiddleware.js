const { error } = require("../utils/response");

// ==========================================
// 404 NOT FOUND HANDLER
// ==========================================

function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Route ${req.method} ${req.originalUrl} not found`));
}

// ==========================================
// CENTRALIZED ERROR HANDLER
// ==========================================

function errorHandler(err, req, res, next) {
  console.error(err.stack || err.message);

  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || "Something went wrong";

  // Mongoose bad ObjectId
  if (err.name === "CastError" && err.kind === "ObjectId") {
    statusCode = 404;
    message = "Resource not found";
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(", ");
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0];
    message = field
      ? `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`
      : "Duplicate field value";
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
  }
  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired";
  }

  // Multer errors
  if (err.name === "MulterError") {
    statusCode = 400;
    message = err.message;
  }

  return error(res, statusCode, message, process.env.NODE_ENV === "production" ? null : err.stack);
}

module.exports = { notFound, errorHandler };
