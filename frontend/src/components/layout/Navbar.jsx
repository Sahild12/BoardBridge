import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { useCart } from "../../context/userCart";
import Logo from "../common/Logo";
import "./Navbar.css";

function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [search, setSearch] = useState("");

  const profileRef = useRef(null);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Sticky shadow once the page has scrolled past the hero
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the profile dropdown when clicking outside it
  useEffect(() => {
    function handleClickOutside(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(search.trim() ? `/products?search=${encodeURIComponent(search.trim())}` : "/products");
    setMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    navigate("/login");
  };

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <>
      <div className="navbar-topbar">
        <span>⚡ Buy and sell hardware safely, hassle-free</span>
      </div>

      <nav className={`navbar ${scrolled ? "navbar-scrolled" : ""}`}>
        <div className="navbar-container">

          <Logo />

          <div className={`navbar-links ${menuOpen ? "navbar-links-open" : ""}`}>
            <NavLink to="/" end onClick={() => setMenuOpen(false)}>Home</NavLink>
            <NavLink to="/products" onClick={() => setMenuOpen(false)}>Products</NavLink>
            <NavLink to="/sell-hardware" onClick={() => setMenuOpen(false)}>Sell Hardware</NavLink>
            <NavLink to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</NavLink>

            {/* Mobile-only quick actions */}
            <div className="navbar-mobile-actions">
              <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
            </div>
          </div>

          <form className="navbar-search" onSubmit={handleSearchSubmit}>
            <span className="navbar-search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search Arduino, ESP32, sensors..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="navbar-search-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </form>

          <div className="navbar-right">
            <Link to="/cart" className="navbar-icon-btn" aria-label="Cart">
              🛒
              {cartCount > 0 && <span className="navbar-cart-badge">{cartCount}</span>}
            </Link>

            <div className="navbar-profile" ref={profileRef}>
              <button
                className="navbar-avatar"
                onClick={() => setProfileOpen((open) => !open)}
                aria-haspopup="true"
                aria-expanded={profileOpen}
              >
                {initial}
              </button>

              {profileOpen && (
                <div className="navbar-dropdown">
                  <div className="navbar-dropdown-header">
                    <strong>{user?.name}</strong>
                    <span>{user?.email}</span>
                  </div>
                  <Link to="/profile" onClick={() => setProfileOpen(false)}>My Profile</Link>
                  <Link to="/dashboard" onClick={() => setProfileOpen(false)}>Dashboard</Link>
                  <Link to="/sell-hardware" onClick={() => setProfileOpen(false)}>My Listings</Link>
                  <Link to="/cart" onClick={() => setProfileOpen(false)}>My Cart</Link>
                  <button className="navbar-dropdown-logout" onClick={handleLogout}>Logout</button>
                </div>
              )}
            </div>

            <button
              className="navbar-menu-toggle"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="Toggle menu"
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>

        </div>
      </nav>
    </>
  );
}

export default Navbar;
