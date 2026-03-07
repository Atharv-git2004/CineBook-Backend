const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * @desc    Protect Middleware
 * Verifies the JWT and attaches the authenticated user to the request.
 */
const protect = async (req, res, next) => {
  let token;

  try {
    // 1. Extract Token from Authorization Header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied: No token provided",
      });
    }

    // 2. Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // FIX: Support both 'id' and '_id' in token payload for better compatibility
    const userId = decoded.id || decoded._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Access denied: Invalid token payload structure",
      });
    }

    // 3. Retrieve User (Excluding password)
    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Authorization failed: User account no longer exists",
      });
    }

    // 4. Attach User to Request
    // This allows controllers to use req.user._id safely
    req.user = user;
    next();

  } catch (error) {
    console.error("Auth Middleware Error:", error.message);

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please log in again.",
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Security check failed: Invalid token signature",
      });
    }

    return res.status(401).json({
      success: false,
      message: "Not authorized to access this route",
    });
  }
};



/**
 * @desc    Role Authorization Middleware
 * Restricts access to specific user roles (e.g., 'admin', 'partner').
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    // Ensure 'protect' was called first
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authorization failed: User context missing",
      });
    }

    // Normalize user role for comparison
    const userRole = req.user.role ? req.user.role.toLowerCase().trim() : "";

    // Normalize required roles
    const allowedRoles = roles.map((role) => role.toLowerCase().trim());

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Role '${req.user.role}' is not authorized for this action`,
      });
    }

    next();
  };
};

module.exports = {
  protect,
  authorize,
};