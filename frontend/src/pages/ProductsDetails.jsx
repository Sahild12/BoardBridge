import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useCart } from "../context/userCart";
import { productApi } from "../api/productApi";
import { normalizeProduct } from "../utils/format";
import "./ProductsDetails.css";

function ProductsDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [actionError, setActionError] = useState("");

  // ==========================================
  // LOAD PRODUCT
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setNotFound(false);

    productApi
      .getById(id)
      .then((res) => {
        if (!cancelled) setProduct(normalizeProduct(res.data));
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return <div className="product-details-page"><p>Loading...</p></div>;
  }

  // ==========================================
  // PRODUCT NOT FOUND
  // ==========================================

  if (notFound || !product) {
    return (
      <div className="product-not-found">
        <h1>Product Not Found</h1>
        <p>The product you're looking for doesn't exist.</p>
        <button onClick={() => navigate("/products")}>
          Back to Products
        </button>
      </div>
    );
  }

  // ==========================================
  // ADD TO CART
  // ==========================================

  const handleAddToCart = async () => {
    setActionError("");
    try {
      await addToCart(product);
      alert("Added to cart!");
    } catch (err) {
      setActionError(err.message || "Could not add this item to your cart.");
    }
  };

  // ==========================================
  // BUY NOW
  // ==========================================

  const handleBuyNow = async () => {
    setActionError("");
    try {
      await addToCart(product);
      navigate("/cart");
    } catch (err) {
      setActionError(err.message || "Could not add this item to your cart.");
    }
  };

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="product-details-page">

      <button className="back-button" onClick={() => navigate("/products")}>
        ← Back to Products
      </button>

      <div className="product-details">

        <div className="product-details-image">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="product-details-content">

          <span className="product-details-category">{product.category}</span>

          <h1>{product.name}</h1>

          <p className="product-details-price">₹{product.price}</p>

          <div className="product-details-info">
            <p><strong>Condition:</strong> {product.condition}</p>
            <p><strong>Location:</strong> {product.location || "India"}</p>
            <p><strong>Seller:</strong> {product.seller}</p>
            <p><strong>Availability:</strong> {product.status === "ACTIVE" ? "In Stock" : "Sold"}</p>
          </div>

          <div className="product-description">
            <h2>Description</h2>
            <p>{product.description}</p>
          </div>

          {actionError && <p className="sell-error">{actionError}</p>}

          <div className="product-actions">
            <button
              className="add-cart-button"
              onClick={handleAddToCart}
              disabled={product.status !== "ACTIVE"}
            >
              Add to Cart
            </button>

            <button
              className="buy-button"
              onClick={handleBuyNow}
              disabled={product.status !== "ACTIVE"}
            >
              Buy Now
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}

export default ProductsDetails;
