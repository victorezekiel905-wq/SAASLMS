const config = require('../config');
const { errorResponse } = require('../utils/response');
const AppError = require('../utils/AppError');
const { Prisma } = require('@prisma/client');

const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error for debugging
  if (config.NODE_ENV === 'development') {
    console.error('ERROR 💥:', err);
  }

  // Prisma Validation Error
  if (err instanceof Prisma.PrismaClientValidationError) {
    error = new AppError('Invalid data provided', 400);
  }

  // Prisma Known Request Error
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const field = err.meta?.target ? err.meta.target[0] : 'field';
      error = new AppError(`Duplicate value for ${field}`, 409);
    }
    if (err.code === 'P2025') {
      error = new AppError('Record not found', 404);
    }
    if (err.code === 'P2003') {
      error = new AppError('Invalid reference to related record', 400);
    }
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    error = new AppError('Invalid token', 401);
  }

  if (err.name === 'TokenExpiredError') {
    error = new AppError('Token expired', 401);
  }

  // Default error
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  return errorResponse(
    res,
    statusCode,
    message,
    config.NODE_ENV === 'development' ? err.stack : null
  );
};

module.exports = errorHandler;
