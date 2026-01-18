const { errorResponse } = require('../utils/response');

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 401, 'Authentication required');
    }

    if (!allowedRoles.includes(req.userRole)) {
      return errorResponse(
        res,
        403,
        'You do not have permission to access this resource'
      );
    }

    next();
  };
};

module.exports = authorize;
