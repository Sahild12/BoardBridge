const Category = require("../models/Category");
const { success, error } = require("../utils/response");

function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// @desc   Get all categories
// @route  GET /api/categories
// @access Public
async function getCategories(req, res, next) {
  try {
    const categories = await Category.find().sort({ name: 1 });
    return success(res, 200, "Categories fetched successfully", categories);
  } catch (err) {
    next(err);
  }
}

// @desc   Get single category
// @route  GET /api/categories/:id
// @access Public
async function getCategoryById(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return error(res, 404, "Category not found");
    }

    return success(res, 200, "Category fetched successfully", category);
  } catch (err) {
    next(err);
  }
}

// @desc   Create category
// @route  POST /api/categories
// @access Private/Admin
async function createCategory(req, res, next) {
  try {
    const { name, description, image } = req.body;

    if (!name) {
      return error(res, 400, "Category name is required");
    }

    const slug = slugify(name);

    const exists = await Category.findOne({ $or: [{ name }, { slug }] });
    if (exists) {
      return error(res, 400, "A category with this name already exists");
    }

    const category = await Category.create({ name, slug, description, image });

    return success(res, 201, "Category created successfully", category);
  } catch (err) {
    next(err);
  }
}

// @desc   Update category
// @route  PUT /api/categories/:id
// @access Private/Admin
async function updateCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return error(res, 404, "Category not found");
    }

    const { name, description, image } = req.body;

    if (name) {
      category.name = name;
      category.slug = slugify(name);
    }
    if (description !== undefined) category.description = description;
    if (image !== undefined) category.image = image;

    await category.save();

    return success(res, 200, "Category updated successfully", category);
  } catch (err) {
    next(err);
  }
}

// @desc   Delete category
// @route  DELETE /api/categories/:id
// @access Private/Admin
async function deleteCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return error(res, 404, "Category not found");
    }

    await category.deleteOne();

    return success(res, 200, "Category deleted successfully", null);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  slugify,
};
