const express = require("express");
const {
  getProfile,
  updateProfile,
  getMyProducts,
  getMyOrders,
  getDashboard,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/me", getProfile);
router.put("/me", updateProfile);
router.get("/my-products", getMyProducts);
router.get("/my-orders", getMyOrders);
router.get("/dashboard", getDashboard);

module.exports = router;
