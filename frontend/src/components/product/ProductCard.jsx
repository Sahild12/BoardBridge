import { useState } from "react";
import { Link } from "react-router-dom";
import "./ProductCard.css";

// ==========================================
// Shared product card used on Home and
// Products. Accepts a normalized product
// (see utils/format.js) and an optional
// onAddToCart handler for the quick-add
// hover action. The wishlist heart is a
// local, per-session UI touch only — it
// doesn't call the backend or persist.
// ==========================================

function ProductCard({ product, onAddToCart }) {
  const isSold = product.status && product.status !== "ACTIVE";
  const [wishlisted, setWishlisted] = useState(false);

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onAddToCart) onAddToCart(product);
  };

  const toggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setWishlisted((prev) => !prev);
  };

  return (
    <Link to={`/products/${product.id}`} className="product-card">

      <div className="product-card-image">
        <img src={product.image} alt={product.name} />

        <div className="product-card-badges">
          {product.condition === "New" && <span className="badge badge-new">New</span>}
          {isSold && <span className="badge badge-sold">Sold</span>}
        </div>

        <button
          className={`product-card-wishlist ${wishlisted ? "is-active" : ""}`}
          onClick={toggleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          {wishlisted ? "♥" : "♡"}
        </button>

        {onAddToCart && !isSold && (
          <button className="product-card-quickadd" onClick={handleQuickAdd}>
            + Add to Cart
          </button>
        )}
      </div>

      <div className="product-card-content">
        <span className="product-card-category">{product.category}</span>
        <h2>{product.name}</h2>

        <div className="product-card-meta">
          <p className="product-card-price">₹{product.price}</p>
          <span className="product-card-condition">{product.condition}</span>
        </div>

        {product.location && (
          <p className="product-card-location">📍 {product.location}</p>
        )}
      </div>

    </Link>
  );
}

export default ProductCard;
