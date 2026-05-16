const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Express-validator result handler.
 * Converts validation errors into a consistent ApiError response.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  const formatted = errors.array().map((e) => ({
    field: e.path || e.param,
    message: e.msg,
  }));

  return next(new ApiError(400, 'Validation failed', formatted));
};

module.exports = validate;
