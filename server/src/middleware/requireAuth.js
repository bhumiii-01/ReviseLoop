const jwt = require('jsonwebtoken');
const HttpError = require('../utils/HttpError');

// Checks the "Authorization: Bearer <token>" header and records who is asking.
function requireAuth(req, res, next) {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) return next(new HttpError(401, 'Please log in'));

  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).sub;
    return next();
  } catch {
    return next(new HttpError(401, 'Your session has expired. Please log in again'));
  }
}

module.exports = requireAuth;
