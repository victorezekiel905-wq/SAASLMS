const { validationResult } = require('express-validator');
const { errorResponse } = require('../utils/response');

/**
 * Middleware to handle express-validator validation results
 * This middleware should be used AFTER validation chains
 * 
 * Usage:
 * router.post('/route', [...validationChains], validate, controller)
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const extractedErrors = errors.array().map(err => ({
      field: err.path || err.param,
      message: err.msg,
    }));

    return errorResponse(res, 400, 'Validation failed', extractedErrors);
  }
  
  next();
};

module.exports = validate;
