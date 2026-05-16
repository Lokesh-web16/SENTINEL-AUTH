const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

/**
 * Bearer-token authentication middleware.
 *
 * Reads the JWT from the `Authorization: Bearer <token>` header,
 * verifies it, fetches the user, and attaches it to `req.user`.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Authentication required. Provide a Bearer token in the Authorization header.');
    }

    const token = authHeader.split(' ')[1].trim();
    if (!token) {
      throw new ApiError(401, 'Authentication token is missing.');
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        throw new ApiError(401, 'Token has expired. Please log in again.');
      }
      throw new ApiError(401, 'Invalid authentication token.');
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      throw new ApiError(401, 'User belonging to this token no longer exists.');
    }

    // Attach user info to the request
    req.user = user;
    req.tokenPayload = decoded;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { protect };
