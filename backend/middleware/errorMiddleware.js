function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || 'value';
    return res.status(409).json({
      success: false,
      message: `${field} already exists. Room numbers must be unique.`,
    });
  }

  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: 'Room validation failed.',
      errors,
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid value for ${error.path}.`,
    });
  }

  if (
    error.name === 'MongooseServerSelectionError' ||
    error.name === 'MongoNetworkError' ||
    error.name === 'MongoServerError'
  ) {
    console.error('Database error:', error.message);
    return res.status(503).json({
      success: false,
      message: 'The database is currently unavailable. Please try again later.',
    });
  }

  console.error('Request error:', error);
  return res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred.',
  });
}

module.exports = { notFound, errorHandler };
