const ApiResponse = require('../utils/apiResponse');
const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || [message];

  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Resource not found with id: ${err.value}`;
    errors = [message];
  }

  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `Duplicate value entered for: ${field}`;
    errors = [message];
  }

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error';
    errors = Object.values(err.errors).map((val) => val.message);
  }

  if (
    err.name === 'MongoServerSelectionError' ||
    (err.name === 'MongooseError' && err.message.includes('buffering timed out'))
  ) {
    statusCode = 503;
    message = 'Database connection temporarily unavailable.';
    errors = [message];
  }

  logger.error(`${req.method} ${req.originalUrl} - ${statusCode} ${message}`, err.stack || '');

  return ApiResponse.error(res, message, statusCode, errors);
};

module.exports = errorHandler;
