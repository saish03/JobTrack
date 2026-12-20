
// ==========================================
// JOBTRACK - GLOBAL ERROR HANDLING
// ==========================================

// Handle routes that do not exist
export const notFound = (req, res, next) => {
  const error = new Error(
    `Route not found: ${req.originalUrl}`
  );

  error.statusCode = 404;

  next(error);
};

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode =
    err.statusCode ||
    err.status ||
    (res.statusCode >= 400 ? res.statusCode : 500);

  let message = err.message || "Internal server error";

  // ==========================================
  // MONGOOSE VALIDATION ERROR
  // ==========================================

  if (err.name === "ValidationError") {
    statusCode = 400;

    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ");
  }

  // ==========================================
  // INVALID MONGODB OBJECT ID
  // ==========================================

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID";
  }

  // ==========================================
  // DUPLICATE DATABASE ENTRY
  // ==========================================

  if (err.code === 11000) {
    statusCode = 409;

    if (err.keyPattern?.email) {
      message = "An account with this email already exists";
    } else {
      message = "A record with this value already exists";
    }
  }

  // ==========================================
  // JWT AUTHENTICATION ERRORS
  // ==========================================

  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token";
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Session expired. Please log in again.";
  }

  // ==========================================
  // INVALID JSON REQUEST
  // ==========================================

  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON request";
  }

  // ==========================================
  // SERVER ERROR LOGGING
  // ==========================================

  if (statusCode >= 500) {
    console.error("Server error:", err.name);
    message = "Internal server error. Please try again.";
  }

  // ==========================================
  // SEND ERROR RESPONSE
  // ==========================================

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

// Also support default imports
export default errorHandler;
