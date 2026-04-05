import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

/**
 * Middleware to protect routes via JWT verification
 */
const protect = async (req, res, next) => {
  let token;

  // Ensure Bearer token exists in the Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extract the token (e.g., "Bearer eyJhbGci...")
      token = req.headers.authorization.split(' ')[1];

      // Decode token using the secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Bind the user object to request (excluding password)
      req.user = await User.findById(decoded.userId).select('-password');

      if (!req.user) {
        res.status(401);
        return next(new Error('User does not exist.'));
      }

      // Check if Admin blocked this user
      if (req.user.isBlocked) {
        res.status(403);
        return next(new Error('Your account has been blocked by an administrator.'));
      }

      next();
    } catch (error) {
      res.status(401);
      next(new Error('Not authorized, token failed or expired.'));
    }
  }

  if (!token) {
    res.status(401);
    next(new Error('Not authorized, no token provided.'));
  }
};

/**
 * Middleware for Role-Based Access Control (RBAC)
 * @param  {...String} roles - Array of allowed roles (e.g., 'admin', 'vendor')
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403);
      return next(
        new Error(`Unauthorized Access: Role '${req.user ? req.user.role : 'unknown'}' is not permitted.`)
      );
    }
    next();
  };
};

export { protect, authorizeRoles };
