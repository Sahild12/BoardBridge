const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const { success, error } = require("../utils/response");

// ==========================================
// @desc   Register a new user
// @route  POST /api/auth/register
// @access Public
// ==========================================

async function register(req, res, next) {
  try {
    const { name, email, password, phone, location } = req.body;

    if (!name || !email || !password) {
      return error(res, 400, "Name, email and password are required");
    }

    if (String(password).length < 6) {
      return error(res, 400, "Password must be at least 6 characters");
    }

    const existingUser = await User.findOne({ email: String(email).toLowerCase().trim() });

    if (existingUser) {
      return error(res, 400, "An account with this email already exists");
    }

    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      password,
      phone: phone || "",
      location: location || "",
    });

    return success(res, 201, "Account created successfully", {
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Login user
// @route  POST /api/auth/login
// @access Public
// ==========================================

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return error(res, 400, "Email and password are required");
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select("+password");

    if (!user) {
      return error(res, 401, "Invalid email or password");
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return error(res, 401, "Invalid email or password");
    }

    const token = generateToken(user._id);

    return success(res, 200, "Login successful", {
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Get currently authenticated user
// @route  GET /api/auth/me
// @access Private
// ==========================================

async function getMe(req, res, next) {
  try {
    return success(res, 200, "Current user fetched successfully", {
      user: req.user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, getMe };
