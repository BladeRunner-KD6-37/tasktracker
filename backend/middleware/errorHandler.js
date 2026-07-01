// Catches errors passed via next(error) from any controller
// and sends back a consistent JSON error response.
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Server Error";

  // Mongoose validation error (e.g. missing required field, bad enum value)
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(", ");
  }

  // Mongoose bad ObjectId (e.g. malformed :id in URL)
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid id: ${err.value}`;
  }

  // Duplicate key error, in case unique fields are added later
  if (err.code === 11000) {
    statusCode = 400;
    message = "Duplicate field value entered";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

// Handles requests to routes that don't exist
const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

module.exports = { errorHandler, notFound };