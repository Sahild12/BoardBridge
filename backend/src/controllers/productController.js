const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const Product = require("../models/Product");
const Category = require("../models/Category");
const { success, error } = require("../utils/response");

const CONDITIONS = ["NEW", "LIKE_NEW", "USED"];
const STATUSES = ["ACTIVE", "SOLD", "INACTIVE"];

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function toImageUrls(req, filenames) {
  const base = `${req.protocol}://${req.get("host")}`;
  return filenames.map((f) => (f.startsWith("http") ? f : `${base}/uploads/${f}`));
}

// Attach absolute image URLs to a product (or array of products)
// before sending it to the client, without mutating stored filenames.
function withImageUrls(req, productDoc) {
  const obj = productDoc.toObject ? productDoc.toObject() : productDoc;
  return { ...obj, images: toImageUrls(req, obj.images || []) };
}

function withImageUrlsMany(req, productDocs) {
  return productDocs.map((p) => withImageUrls(req, p));
}

// ==========================================
// @desc   Get all products (search/filter/sort/paginate)
// @route  GET /api/products
// @access Public
// ==========================================

async function getProducts(req, res, next) {
  try {
    const {
      search,
      category,
      condition,
      minPrice,
      maxPrice,
      location,
      status,
      sort,
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};

    // Default: only show ACTIVE listings on the public marketplace
    // unless a specific status is explicitly requested.
    query.status = status && STATUSES.includes(status) ? status : "ACTIVE";

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query.$or = [{ name: regex }, { description: regex }];

      // Also allow matching by category name
      const matchingCategories = await Category.find({ name: regex }).select("_id");
      if (matchingCategories.length > 0) {
        query.$or.push({ category: { $in: matchingCategories.map((c) => c._id) } });
      }
    }

    if (category) {
      if (isValidObjectId(category)) {
        query.category = category;
      } else {
        // allow passing slug or name
        const cat = await Category.findOne({
          $or: [{ slug: category }, { name: category }],
        });
        if (cat) {
          query.category = cat._id;
        } else {
          // no matching category -> no results
          return success(res, 200, "Products fetched successfully", [], {
            page: Number(page),
            limit: Number(limit),
            totalItems: 0,
            totalPages: 0,
          });
        }
      }
    }

    if (condition && CONDITIONS.includes(condition)) {
      query.condition = condition;
    }

    if (location && location.trim()) {
      query.location = new RegExp(location.trim(), "i");
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Sorting
    let sortOption = { createdAt: -1 }; // newest first by default
    switch (sort) {
      case "priceAsc":
        sortOption = { price: 1 };
        break;
      case "priceDesc":
        sortOption = { price: -1 };
        break;
      case "newest":
        sortOption = { createdAt: -1 };
        break;
      case "oldest":
        sortOption = { createdAt: 1 };
        break;
      case "nameAsc":
        sortOption = { name: 1 };
        break;
      case "nameDesc":
        sortOption = { name: -1 };
        break;
      default:
        break;
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 12);
    const skip = (pageNum - 1) * limitNum;

    const [products, totalItems] = await Promise.all([
      Product.find(query)
        .populate("category", "name slug")
        .populate("seller", "name location")
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(query),
    ]);

    return success(res, 200, "Products fetched successfully", withImageUrlsMany(req, products), {
      page: pageNum,
      limit: limitNum,
      totalItems,
      totalPages: Math.ceil(totalItems / limitNum) || 0,
    });
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Get logged-in user's products
// @route  GET /api/products/my-products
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
// @desc   Get single product
// @route  GET /api/products/:id
// @access Public
// ==========================================

async function getProductById(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return error(res, 404, "Product not found");
    }

    const product = await Product.findById(req.params.id)
      .populate("category", "name slug")
      .populate("seller", "name location email");

    if (!product) {
      return error(res, 404, "Product not found");
    }

    return success(res, 200, "Product fetched successfully", withImageUrls(req, product));
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Create product (with optional images)
// @route  POST /api/products
// @access Private
// ==========================================

async function createProduct(req, res, next) {
  try {
    const { name, description, price, condition, location, category } = req.body;

    if (!name || !description || !price || !condition || !category) {
      return error(res, 400, "Name, description, price, condition and category are required");
    }

    if (!CONDITIONS.includes(condition)) {
      return error(res, 400, "Invalid condition value");
    }

    if (Number(price) <= 0) {
      return error(res, 400, "Price must be a positive number");
    }

    let categoryDoc;
    if (isValidObjectId(category)) {
      categoryDoc = await Category.findById(category);
    } else {
      categoryDoc = await Category.findOne({
        $or: [{ slug: category }, { name: category }],
      });
    }

    if (!categoryDoc) {
      return error(res, 400, "Invalid category");
    }

    const images = req.files && req.files.length > 0 ? req.files.map((f) => f.filename) : [];

    const product = await Product.create({
      name: String(name).trim(),
      description: String(description).trim(),
      price: Number(price),
      condition,
      location: location || "",
      category: categoryDoc._id,
      // IMPORTANT: seller always comes from the authenticated JWT user,
      // never trusted from the request body.
      seller: req.user._id,
      images,
    });

    const populated = await product.populate([
      { path: "category", select: "name slug" },
      { path: "seller", select: "name location" },
    ]);

    return success(res, 201, "Product listed successfully", withImageUrls(req, populated));
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Update product
// @route  PUT /api/products/:id
// @access Private (owner only)
// ==========================================

async function updateProduct(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return error(res, 404, "Product not found");
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return error(res, 404, "Product not found");
    }

    if (product.seller.toString() !== req.user._id.toString() && req.user.role !== "ADMIN") {
      return error(res, 403, "You are not allowed to edit this product");
    }

    const { name, description, price, condition, location, category, status } = req.body;

    if (name) product.name = String(name).trim();
    if (description) product.description = String(description).trim();

    if (price !== undefined) {
      if (Number(price) <= 0) {
        return error(res, 400, "Price must be a positive number");
      }
      product.price = Number(price);
    }

    if (condition) {
      if (!CONDITIONS.includes(condition)) {
        return error(res, 400, "Invalid condition value");
      }
      product.condition = condition;
    }

    if (location !== undefined) product.location = location;

    if (category) {
      let categoryDoc;
      if (isValidObjectId(category)) {
        categoryDoc = await Category.findById(category);
      } else {
        categoryDoc = await Category.findOne({
          $or: [{ slug: category }, { name: category }],
        });
      }
      if (!categoryDoc) {
        return error(res, 400, "Invalid category");
      }
      product.category = categoryDoc._id;
    }

    if (status) {
      if (!STATUSES.includes(status)) {
        return error(res, 400, "Invalid status value");
      }
      product.status = status;
    }

    // Replace images if new ones were uploaded
    if (req.files && req.files.length > 0) {
      // delete old image files from disk
      product.images.forEach((filename) => {
        const filePath = path.join(__dirname, "../../uploads", filename);
        fs.unlink(filePath, () => {});
      });
      product.images = req.files.map((f) => f.filename);
    }

    await product.save();

    const populated = await product.populate([
      { path: "category", select: "name slug" },
      { path: "seller", select: "name location" },
    ]);

    return success(res, 200, "Product updated successfully", withImageUrls(req, populated));
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Add / append images to a product
// @route  POST /api/products/:id/images
// @access Private (owner only)
// ==========================================

async function addProductImages(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return error(res, 404, "Product not found");
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return error(res, 404, "Product not found");
    }

    if (product.seller.toString() !== req.user._id.toString() && req.user.role !== "ADMIN") {
      return error(res, 403, "You are not allowed to edit this product");
    }

    if (!req.files || req.files.length === 0) {
      return error(res, 400, "No images uploaded");
    }

    product.images.push(...req.files.map((f) => f.filename));
    await product.save();

    return success(res, 200, "Images added successfully", {
      images: toImageUrls(req, product.images),
    });
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Update product status only
// @route  PATCH /api/products/:id/status
// @access Private (owner only)
// ==========================================

async function updateProductStatus(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return error(res, 404, "Product not found");
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return error(res, 404, "Product not found");
    }

    if (product.seller.toString() !== req.user._id.toString() && req.user.role !== "ADMIN") {
      return error(res, 403, "You are not allowed to edit this product");
    }

    const { status } = req.body;

    if (!status || !STATUSES.includes(status)) {
      return error(res, 400, "Invalid status value");
    }

    product.status = status;
    await product.save();

    return success(res, 200, "Product status updated successfully", product);
  } catch (err) {
    next(err);
  }
}

// ==========================================
// @desc   Delete product
// @route  DELETE /api/products/:id
// @access Private (owner only)
// ==========================================

async function deleteProduct(req, res, next) {
  try {
    if (!isValidObjectId(req.params.id)) {
      return error(res, 404, "Product not found");
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return error(res, 404, "Product not found");
    }

    if (product.seller.toString() !== req.user._id.toString() && req.user.role !== "ADMIN") {
      return error(res, 403, "You are not allowed to delete this product");
    }

    // Delete uploaded image files from disk
    product.images.forEach((filename) => {
      const filePath = path.join(__dirname, "../../uploads", filename);
      fs.unlink(filePath, () => {});
    });

    await product.deleteOne();

    return success(res, 200, "Product deleted successfully", null);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getProducts,
  getMyProducts,
  getProductById,
  createProduct,
  updateProduct,
  addProductImages,
  updateProductStatus,
  deleteProduct,
  withImageUrls,
  withImageUrlsMany,
};
