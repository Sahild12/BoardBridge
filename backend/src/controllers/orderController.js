const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { getOrCreateCart } = require("./cartController");
const { success, error } = require("../utils/response");

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

const SHIPPING_FEE = 50; // flat shipping fee; swap for real logic later

// ==========================================
// @desc   Create order from current cart (checkout)
// @route  POST /api/orders
// @access Private
// ==========================================

async function createOrder(req, res, next) {
  try {
    const { shippingAddress } = req.body;

    const requiredFields = ["name", "email", "phone", "address", "city", "state", "pincode"];
    const missing = requiredFields.filter((f) => !shippingAddress || !shippingAddress[f]);

    if (missing.length > 0) {
      return error(res, 400, `Missing shipping fields: ${missing.join(", ")}`);
    }

    const cart = await getOrCreateCart(req.user._id);
    await cart.populate("items.product");

    if (cart.items.length === 0) {
      return error(res, 400, "Your cart is empty");
    }

    // ==========================================
    // VALIDATE PRODUCT AVAILABILITY
    // ==========================================

    const orderItems = [];
    let subtotal = 0;

    for (const item of cart.items) {
      const product = item.product;

      if (!product) {
        return error(res, 400, "One of the items in your cart no longer exists");
      }

      if (product.status !== "ACTIVE") {
        return error(res, 400, `"${product.name}" is no longer available`);
      }

      const lineSubtotal = product.price * item.quantity;
      subtotal += lineSubtotal;

      orderItems.push({
        product: product._id,
        productName: product.name,
        price: product.price,
        quantity: item.quantity,
        subtotal: lineSubtotal,
      });
    }

    const shippingFee = SHIPPING_FEE;
    const totalAmount = subtotal + shippingFee;

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      subtotal,
      shippingFee,
      totalAmount,
      status: "PENDING",
    });

    // Mark single-quantity hardware listings as SOLD once ordered
    // (BoardBridge sells individual used/new hardware units).
    await Product.updateMany(
      { _id: { $in: orderItems.map((i) => i.product) } },
      { $set: { status: "SOLD" } }
    );

    // Clear the cart after a successful order
    cart.items = [];
    await cart.save();

    return success(res, 201, "Order placed successfully", order);
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Get logged-in user's orders
// @route  GET /api/orders
// @access Private
// ==========================================

async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return success(res, 200, "Orders fetched successfully", orders);
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Get single order (owner only)
// @route  GET /api/orders/:id
// @access Private
// ==========================================

async function getOrderById(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return error(res, 404, "Order not found");
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return error(res, 404, "Order not found");
    }

    if (order.user.toString() !== req.user._id.toString() && req.user.role !== "ADMIN") {
      return error(res, 403, "You are not allowed to view this order");
    }

    return success(res, 200, "Order fetched successfully", order);
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Cancel an order (owner only, if still cancellable)
// @route  PATCH /api/orders/:id/cancel
// @access Private
// ==========================================

async function cancelOrder(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return error(res, 404, "Order not found");
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return error(res, 404, "Order not found");
    }

    if (order.user.toString() !== req.user._id.toString() && req.user.role !== "ADMIN") {
      return error(res, 403, "You are not allowed to cancel this order");
    }

    if (["SHIPPED", "DELIVERED", "CANCELLED"].includes(order.status)) {
      return error(res, 400, `Order cannot be cancelled once it is ${order.status}`);
    }

    order.status = "CANCELLED";
    await order.save();

    // Re-activate the products tied to this cancelled order
    await Product.updateMany(
      { _id: { $in: order.items.map((i) => i.product) } },
      { $set: { status: "ACTIVE" } }
    );

    return success(res, 200, "Order cancelled successfully", order);
  } catch (err) {
    next(err);
  }
}

module.exports = { createOrder, getMyOrders, getOrderById, cancelOrder };
