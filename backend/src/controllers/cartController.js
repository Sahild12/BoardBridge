const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { success, error } = require("../utils/response");

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
}

async function populateCart(cart) {
  return cart.populate({
    path: "items.product",
    select: "name price images status condition seller",
  });
}

// ==========================================
// @desc   Get current user's cart
// @route  GET /api/cart
// @access Private
// ==========================================

async function getCart(req, res, next) {
  try {
    const cart = await getOrCreateCart(req.user._id);
    await populateCart(cart);
    return success(res, 200, "Cart fetched successfully", cart);
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Add item to cart (or increase qty if it exists)
// @route  POST /api/cart/items
// @access Private
// ==========================================

async function addItemToCart(req, res, next) {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId || !isValidObjectId(productId)) {
      return error(res, 400, "A valid productId is required");
    }

    const qty = Math.max(1, parseInt(quantity, 10) || 1);

    const product = await Product.findById(productId);

    if (!product) {
      return error(res, 404, "Product not found");
    }

    if (product.status !== "ACTIVE") {
      return error(res, 400, "This product is no longer available");
    }

    const cart = await getOrCreateCart(req.user._id);

    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity += qty;
      existingItem.price = product.price; // refresh price snapshot
    } else {
      cart.items.push({
        product: product._id,
        quantity: qty,
        price: product.price,
      });
    }

    await cart.save();
    await populateCart(cart);

    return success(res, 200, "Item added to cart", cart);
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Update item quantity in cart
//         (increase / decrease / set explicit value)
// @route  PUT /api/cart/items/:productId
// @access Private
// ==========================================

async function updateCartItem(req, res, next) {
  try {
    const { productId } = req.params;
    const { quantity, action } = req.body;

    if (!isValidObjectId(productId)) {
      return error(res, 400, "Invalid product id");
    }

    const cart = await getOrCreateCart(req.user._id);

    const item = cart.items.find((i) => i.product.toString() === productId);

    if (!item) {
      return error(res, 404, "Item not found in cart");
    }

    if (action === "increase") {
      item.quantity += 1;
    } else if (action === "decrease") {
      item.quantity -= 1;
    } else if (quantity !== undefined) {
      item.quantity = Math.max(0, parseInt(quantity, 10) || 0);
    } else {
      return error(res, 400, "Provide either 'quantity' or an 'action' of increase/decrease");
    }

    // Remove item once quantity reaches zero
    cart.items = cart.items.filter((i) => i.quantity > 0);

    await cart.save();
    await populateCart(cart);

    return success(res, 200, "Cart updated successfully", cart);
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Remove one item from cart
// @route  DELETE /api/cart/items/:productId
// @access Private
// ==========================================

async function removeCartItem(req, res, next) {
  try {
    const { productId } = req.params;

    if (!isValidObjectId(productId)) {
      return error(res, 400, "Invalid product id");
    }

    const cart = await getOrCreateCart(req.user._id);

    cart.items = cart.items.filter((i) => i.product.toString() !== productId);

    await cart.save();
    await populateCart(cart);

    return success(res, 200, "Item removed from cart", cart);
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Clear entire cart
// @route  DELETE /api/cart
// @access Private
// ==========================================

async function clearCart(req, res, next) {
  try {
    const cart = await getOrCreateCart(req.user._id);
    cart.items = [];
    await cart.save();

    return success(res, 200, "Cart cleared successfully", cart);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCart,
  addItemToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  getOrCreateCart,
};
