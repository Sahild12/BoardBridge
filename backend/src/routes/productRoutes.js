const express = require("express");
const {
  getProducts,
  getMyProducts,
  getProductById,
  createProduct,
  updateProduct,
  addProductImages,
  updateProductStatus,
  deleteProduct,
} = require("../controllers/productController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// IMPORTANT: /my-products must be registered before /:id
// or Express will treat "my-products" as an :id param.
router.get("/my-products", protect, getMyProducts);

router.get("/", getProducts);
router.get("/:id", getProductById);

router.post("/", protect, upload.array("images", 5), createProduct);
router.put("/:id", protect, upload.array("images", 5), updateProduct);
router.delete("/:id", protect, deleteProduct);

router.patch("/:id/status", protect, updateProductStatus);
router.post("/:id/images", protect, upload.array("images", 5), addProductImages);

module.exports = router;
