import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";

import { productApi } from "../api/productApi";
import { categoryApi } from "../api/categoryApi";
import { normalizeProduct, conditionToBackend } from "../utils/format";
import { useCart } from "../context/userCart";
import ProductCard from "../components/product/ProductCard";

import "./Products.css";

const SORT_MAP = {
  "low-high": "priceAsc",
  "high-low": "priceDesc",
  name: "nameAsc",
};

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();

  // =====================================================
  // STATE
  // =====================================================

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [condition, setCondition] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState(
    searchParams.get("sort") === "newest" ? "" : ""
  );

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // =====================================================
  // LOAD CATEGORIES (once)
  // =====================================================

  useEffect(() => {
    categoryApi
      .getAll()
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));
  }, []);

  // =====================================================
  // LOAD PRODUCTS (whenever filters change)
  // =====================================================

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = {
        search: search || undefined,
        category: category || undefined,
        condition: condition ? conditionToBackend(condition) : undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        sort: SORT_MAP[sort] || undefined,
        limit: 48,
      };

      const res = await productApi.getAll(params);
      setProducts((res.data || []).map(normalizeProduct));
    } catch (err) {
      setError(err.message || "Failed to load products.");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, condition, minPrice, maxPrice, sort]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // =====================================================
  // SEARCH / CATEGORY -> sync to URL
  // =====================================================

  const updateSearch = (value) => {
    setSearch(value);
    setSearchParams({
      ...(value && { search: value }),
      ...(category && { category }),
    });
  };

  const updateCategory = (value) => {
    setCategory(value);
    setSearchParams({
      ...(search && { search }),
      ...(value && { category: value }),
    });
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setCondition("");
    setMinPrice("");
    setMaxPrice("");
    setSort("");
    setSearchParams({});
  };

  const activeFilterCount = [category, condition, minPrice, maxPrice].filter(Boolean).length;

  const handleAddToCart = async (product) => {
    try {
      await addToCart(product);
    } catch {
      // cart page reflects real state; no need to surface here
    }
  };

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <div className="products-page">

      <div className="products-header">
        <div className="container">
          <span className="eyebrow">Marketplace</span>
          <h1>Buy Hardware</h1>
          <p>Find electronic hardware for your next project.</p>

          <div className="search-container">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search Arduino, ESP32, sensors..."
              value={search}
              onChange={(e) => updateSearch(e.target.value)}
            />
            {search && (
              <button className="search-clear" onClick={() => updateSearch("")}>✕</button>
            )}
          </div>
        </div>
      </div>

      <div className="container products-body">

        <div className="category-pills">
          <button
            className={category === "" ? "pill pill-active" : "pill"}
            onClick={() => updateCategory("")}
          >
            All Products
          </button>

          {categories.map((item) => (
            <button
              key={item._id}
              className={category === item.slug ? "pill pill-active" : "pill"}
              onClick={() => updateCategory(item.slug)}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="products-toolbar">
          <button
            className="filter-toggle"
            onClick={() => setFiltersOpen((open) => !open)}
          >
            ⚙ Filters {activeFilterCount > 0 && <span className="filter-count">{activeFilterCount}</span>}
          </button>

          <p className="results-count">
            {loading ? "Loading..." : `${products.length} products found`}
          </p>

          <select
            className="sort-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="">Sort: Default</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
            <option value="name">Name (A-Z)</option>
          </select>
        </div>

        {filtersOpen && (
          <div className="filters-panel">
            <div className="filter-group">
              <label>Condition</label>
              <select value={condition} onChange={(e) => setCondition(e.target.value)}>
                <option value="">All Conditions</option>
                <option value="New">New</option>
                <option value="Like New">Like New</option>
                <option value="Used">Used</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Min Price</label>
              <input type="number" placeholder="₹0" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
            </div>

            <div className="filter-group">
              <label>Max Price</label>
              <input type="number" placeholder="₹10000" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
            </div>

            <button className="btn btn-outline clear-filter-button" onClick={clearFilters}>
              Clear All
            </button>
          </div>
        )}

        {error && <div className="no-products"><p>{error}</p></div>}

        {!loading && !error && products.length === 0 ? (
          <div className="no-products">
            <h2>No products found</h2>
            <p>Try changing your search or filters.</p>
          </div>
        ) : (
          <div className="products-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
            ))}
          </div>
        )}

      </div>

    </div>
  );
}

export default Products;
