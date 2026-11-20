const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Product name is required"], trim: true },
    description: { type: String, required: [true, "Description is required"], trim: true },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [1, "Price must be a positive number"],
    },
    condition: {
      type: String,
      enum: ["NEW", "LIKE_NEW", "USED"],
      required: [true, "Condition is required"],
    },
    location: { type: String, trim: true, default: "" },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["ACTIVE", "SOLD", "INACTIVE"],
      default: "ACTIVE",
    },
  },
  { timestamps: true }
);

// Support full text-ish search on name/description
productSchema.index({ name: "text", description: "text" });

module.exports = mongoose.model("Product", productSchema);
