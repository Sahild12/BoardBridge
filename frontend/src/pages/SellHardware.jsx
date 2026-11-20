import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { categoryApi } from "../api/categoryApi";
import { productApi } from "../api/productApi";
import { conditionToBackend } from "../utils/format";

import "./SellHardware.css";

function SellHardware() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    condition: "",
    location: "",
    description: "",
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // ==========================================
  // LOAD CATEGORIES FROM BACKEND
  // ==========================================

  useEffect(() => {
    categoryApi
      .getAll()
      .then((res) => setCategories(res.data || []))
      .catch(() => setError("Could not load categories. Is the backend running?"));
  }, []);

  // ==========================================
  // HANDLE TEXT INPUTS
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // HANDLE IMAGE UPLOAD
  // The seller picks a file from their computer;
  // we keep the real File for upload and only use
  // FileReader to render a local preview.
  // ==========================================

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setError("");
    setImageFile(file);

    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview("");
  };

  // ==========================================
  // SUBMIT FORM
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !formData.name.trim() ||
      !formData.category ||
      !formData.price ||
      !formData.condition ||
      !formData.description.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (Number(formData.price) <= 0) {
      setError("Please enter a valid price.");
      return;
    }

    if (!imageFile) {
      setError("Please upload a product image.");
      return;
    }

    setSubmitting(true);

    try {
      // Seller identity is never sent from the frontend -
      // the backend derives it from the JWT.
      await productApi.create(
        {
          name: formData.name.trim(),
          category: formData.category,
          price: Number(formData.price),
          condition: conditionToBackend(formData.condition),
          location: formData.location.trim() || "India",
          description: formData.description.trim(),
        },
        [imageFile]
      );

      alert("Your hardware has been listed successfully!");
      navigate("/products");
    } catch (err) {
      setError(err.message || "Could not list your hardware. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="sell-hardware-page">

      <div className="sell-hardware-card">

        <div className="sell-header">
          <h1>Sell Your Hardware</h1>
          <p>List your second-hand IoT hardware on BoardBridge.</p>
        </div>

        {error && <div className="sell-error">{error}</div>}

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label htmlFor="name">Product Name *</label>
            <input
              id="name"
              type="text"
              name="name"
              placeholder="e.g. Arduino Uno R3"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="category">Category *</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="">Select Category</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="price">Price *</label>
            <input
              id="price"
              type="number"
              name="price"
              min="1"
              placeholder="Enter price in ₹"
              value={formData.price}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="condition">Condition *</label>
            <select
              id="condition"
              name="condition"
              value={formData.condition}
              onChange={handleChange}
            >
              <option value="">Select Condition</option>
              <option value="New">New</option>
              <option value="Like New">Like New</option>
              <option value="Used">Used</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="location">Location</label>
            <input
              id="location"
              type="text"
              name="location"
              placeholder="Kolhapur, Maharashtra"
              value={formData.location}
              onChange={handleChange}
            />
          </div>

          <div className="form-group upload-group">
            <label htmlFor="image">Product Image *</label>
            <div className="upload-dropzone">
              <span className="upload-dropzone-icon">📷</span>
              <span className="upload-dropzone-text">
                <strong>Click to upload</strong> or drag a photo here
              </span>
              <input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
            </div>
            <small>JPG, PNG or WEBP. Maximum 5 MB.</small>
          </div>

          {imagePreview && (
            <div className="image-preview">
              <p>Image Preview</p>
              <img src={imagePreview} alt="Product preview" />
              <button type="button" onClick={removeImage} className="remove-button">
                Remove Image
              </button>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              rows="6"
              placeholder="Describe your hardware, condition, usage, included accessories, etc."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="sell-button" disabled={submitting}>
            {submitting ? "Listing..." : "List Hardware"}
          </button>

        </form>

      </div>

    </div>
  );
}

export default SellHardware;
