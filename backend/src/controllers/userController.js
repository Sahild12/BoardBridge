const Product = require("../models/Product");
const Order = require("../models/Order");
const { success, error } = require("../utils/response");
const { withImageUrlsMany } = require("./productController");

// ==========================================
// @desc   Get current user's profile
// @route  GET /api/users/me
// @access Private
// ==========================================

async function getProfile(req, res, next) {
  try {
    return success(res, 200, "Profile fetched successfully", req.user.toSafeObject());
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Update current user's profile
// @route  PUT /api/users/me
// @access Private
// ==========================================

async function updateProfile(req, res, next) {
  try {
    const { name, phone, location, profileImage } = req.body;

    const user = req.user;

    if (name) user.name = String(name).trim();
    if (phone !== undefined) user.phone = phone;
    if (location !== undefined) user.location = location;
    if (profileImage !== undefined) user.profileImage = profileImage;

    await user.save();

    return success(res, 200, "Profile updated successfully", user.toSafeObject());
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Get logged-in seller's products
// @route  GET /api/users/my-products
// @access Private
// ==========================================

async function getMyProducts(req, res, next) {
  try {
    const products = await Product.find({ seller: req.user._id })
      .populate("category", "name slug")
      .sort({ createdAt: -1 });

    return success(res, 200, "Your products fetched successfully", withImageUrlsMany(req, products));
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Get logged-in user's orders
// @route  GET /api/users/my-orders
// @access Private
// ==========================================

async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return success(res, 200, "Your orders fetched successfully", orders);
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Seller/user dashboard summary
// @route  GET /api/users/dashboard
// @access Private
// ==========================================

async function getDashboard(req, res, next) {
  try {
    const userId = req.user._id;

    const [totalListings, activeListings, soldProducts, orders] = await Promise.all([
      Product.countDocuments({ seller: userId }),
      Product.countDocuments({ seller: userId, status: "ACTIVE" }),
      Product.countDocuments({ seller: userId, status: "SOLD" }),
      Order.find({ user: userId }),
    ]);

    const totalOrders = orders.length;
    const totalRevenue = orders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const [recentListings, recentOrders] = await Promise.all([
      Product.find({ seller: userId }).sort({ createdAt: -1 }).limit(5),
      Order.find({ user: userId }).sort({ createdAt: -1 }).limit(5),
    ]);

    return success(res, 200, "Dashboard data fetched successfully", {
      totalListings,
      activeListings,
      soldProducts,
      totalOrders,
      totalRevenue,
      recentListings: withImageUrlsMany(req, recentListings),
      recentOrders,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProfile, updateProfile, getMyProducts, getMyOrders, getDashboard };
