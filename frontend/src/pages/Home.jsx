import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import { productApi } from "../api/productApi";
import { categoryApi } from "../api/categoryApi";
import { useCart } from "../context/userCart";
import { normalizeProduct } from "../utils/format";
import ProductCard from "../components/product/ProductCard";
import CountdownTimer from "../components/common/CountdownTimer";

import "./Home.css";

// Small, tasteful icon per category name — purely
// decorative, falls back to a plug icon for anything
// not in the list (e.g. an admin-added category).
const CATEGORY_ICONS = {
  "Development Boards": "🔧",
  "Sensors": "📡",
  "Jumper Wires": "🔌",
  "Display Screens": "🖥️",
  "Basic Components": "🔩",
  "Cables": "🧵",
  "Modules": "📶",
  "Motors": "⚙️",
  "Breadboards": "🧱",
  "Power Supplies": "🔋",
  "Other": "📦",
};

function Home() {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [categories, setCategories] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      categoryApi.getAll(),
      productApi.getAll({ sort: "newest", limit: 8 }),
      productApi.getAll({ sort: "priceDesc", limit: 4 }),
    ])
      .then(([catRes, prodRes, featuredRes]) => {
        setCategories(catRes.data || []);
        setNewArrivals((prodRes.data || []).map(normalizeProduct));
        setFeatured((featuredRes.data || []).map(normalizeProduct));
      })
      .catch(() => {
        setCategories([]);
        setNewArrivals([]);
        setFeatured([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAddToCart = async (product) => {
    try {
      await addToCart(product);
    } catch {
      // silently ignore — the cart page will reflect the real state
    }
  };

  return (
    <div className="home-page">

      {/* ============================================
          HERO
      ============================================ */}

      <section className="hero">
        <div className="container hero-inner">

          <div className="hero-copy">
            <span className="eyebrow">Trusted Hardware Marketplace</span>

            <h1>
              Buy and sell the <span className="hero-accent">hardware</span> behind
              every great build.
            </h1>

            <p>
              Development boards, sensors, modules and components — sourced
              from makers, sold to makers. Every listing comes straight from
              a verified BoardBridge seller.
            </p>

            <div className="hero-actions">
              <Link to="/products" className="btn btn-primary">Shop Now</Link>
              <Link to="/sell-hardware" className="btn btn-outline">Sell Your Hardware</Link>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-blob" />

            <div className="hero-float hero-float-1">
              <span className="hero-float-icon">🔧</span>
              <div>
                <strong>ESP32 Dev Board</strong>
                <span>₹450</span>
              </div>
            </div>

            <div className="hero-float hero-float-2">
              <span className="hero-float-icon">📡</span>
              <div>
                <strong>Ultrasonic Sensor</strong>
                <span>₹120</span>
              </div>
            </div>

            <div className="hero-float hero-float-3">
              <span className="hero-float-icon">🖥️</span>
              <div>
                <strong>OLED Display</strong>
                <span>₹180</span>
              </div>
            </div>

            <div className="hero-chip-grid">
              {Array.from({ length: 24 }).map((_, i) => (
                <span key={i} />
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* ============================================
          TRUST STRIP
      ============================================ */}

      <section className="trust-strip">
        <div className="container trust-strip-inner">
          <div className="trust-item">
            <span>🚚</span>
            <div><strong>Fast Shipping</strong><p>Ships from local sellers</p></div>
          </div>
          <div className="trust-item">
            <span>🔒</span>
            <div><strong>Secure Payments</strong><p>Protected checkout flow</p></div>
          </div>
          <div className="trust-item">
            <span>↩</span>
            <div><strong>Fair Listings</strong><p>Condition verified upfront</p></div>
          </div>
          <div className="trust-item">
            <span>🎧</span>
            <div><strong>Real Support</strong><p>We're here if something's off</p></div>
          </div>
        </div>
      </section>

      {/* ============================================
          SHOP BY CATEGORY
      ============================================ */}

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Browse</span>
              <h2>Shop by Category</h2>
            </div>
            <Link to="/products" className="section-link">View all products →</Link>
          </div>

          {loading ? (
            <p className="state-message">Loading categories...</p>
          ) : (
            <div className="category-grid">
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  className="category-tile"
                  onClick={() => navigate(`/products?category=${cat.slug}`)}
                >
                  <span className="category-tile-icon">{CATEGORY_ICONS[cat.name] || "📦"}</span>
                  <span className="category-tile-name">{cat.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============================================
          NEW ARRIVALS
      ============================================ */}

      <section className="section section-tinted">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">Just Listed</span>
              <h2>New Arrivals</h2>
            </div>
            <Link to="/products?sort=newest" className="section-link">View all new arrivals →</Link>
          </div>

          {loading ? (
            <p className="state-message">Loading new arrivals...</p>
          ) : newArrivals.length === 0 ? (
            <p className="state-message">
              No listings yet — <Link to="/sell-hardware">be the first to sell something</Link>.
            </p>
          ) : (
            <div className="home-product-grid">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============================================
          FEATURED PICKS
      ============================================ */}

      {!loading && featured.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-heading">
              <div>
                <span className="eyebrow">Handpicked</span>
                <h2>Featured Picks</h2>
              </div>
              <Link to="/products?sort=high-low" className="section-link">View all →</Link>
            </div>

            <div className="home-product-grid">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============================================
          PROMO BANNER
      ============================================ */}

      <section className="promo-banner-section">
        <div className="container promo-banner-grid">

          <div className="promo-banner promo-banner-accent">
            <span className="eyebrow" style={{ color: "#fff" }}>Launch Offer — Ends Tonight</span>
            <h3>Free shipping on your first order</h3>
            <p>Every new BoardBridge account ships its first order on us.</p>
            <CountdownTimer />
            <Link to="/products" className="btn btn-dark">Shop Now</Link>
          </div>

          <div className="promo-banner promo-banner-dark">
            <span className="eyebrow">New This Week</span>
            <h3>Sell what's collecting dust</h3>
            <p>List a board, sensor or module in under two minutes.</p>
            <Link to="/sell-hardware" className="btn btn-on-dark">Start Selling</Link>
          </div>

        </div>
      </section>

      {/* ============================================
          SELL IN 3 STEPS
      ============================================ */}

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">For Sellers</span>
              <h2>List your hardware in minutes</h2>
            </div>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <span className="step-number">01</span>
              <h3>Add your listing</h3>
              <p>Snap a photo, set a price, pick a category. Takes under two minutes.</p>
            </div>
            <div className="step-card">
              <span className="step-number">02</span>
              <h3>Buyers find it</h3>
              <p>Your listing shows up instantly in search, filters and category browsing.</p>
            </div>
            <div className="step-card">
              <span className="step-number">03</span>
              <h3>Ship and get paid</h3>
              <p>Confirm the order, ship it out, and it's marked sold automatically.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================
          FINAL CTA
      ============================================ */}

      <section className="home-cta">
        <div className="container home-cta-inner">
          <div>
            <h2>Got hardware sitting in a drawer?</h2>
            <p>Turn it into your next project's budget.</p>
          </div>
          <Link to="/sell-hardware" className="btn btn-primary">Start Selling</Link>
        </div>
      </section>

    </div>
  );
}

export default Home;
