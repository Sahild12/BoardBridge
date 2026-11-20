const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { error } = require("../utils/response");

// ==========================================
// PROTECT ROUTE - requires valid JWT
// ==========================================

async function protect(req, res, next) {
  try {
    let token;

    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }

    if (!token) {
      return error(res, 401, "Not authorized, no token provided");
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return error(res, 401, "Not authorized, invalid or expired token");
    }

    const user = await User.findById(decoded.id);

    if (!user) {
      return error(res, 401, "Not authorized, user no longer exists");
    }

    req.user = user;
    next();
  } catch (err) {
    return error(res, 500, "Authentication error", err.message);
  }
}

// ==========================================
// AUTHORIZE ROLES
// Usage: authorize("ADMIN")
// ==========================================

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return error(res, 403, "You are not authorized to perform this action");
    }
    next();
  };
}

module.exports = { protect, authorize };
