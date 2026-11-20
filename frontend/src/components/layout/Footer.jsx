import { Link } from "react-router-dom";
import Logo from "../common/Logo";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-top">
          <div className="footer-brand">
            <Logo />
            <p>
              The marketplace for development boards, sensors, modules
              and everything else on your workbench.
            </p>
          </div>

          <div className="footer-column">
            <h4>Marketplace</h4>
            <Link to="/products">Browse Products</Link>
            <Link to="/sell-hardware">Sell Hardware</Link>
            <Link to="/dashboard">Dashboard</Link>
          </div>

          <div className="footer-column">
            <h4>Account</h4>
            <Link to="/profile">My Profile</Link>
            <Link to="/cart">My Cart</Link>
          </div>

          <div className="footer-column">
            <h4>Trust &amp; Safety</h4>
            <span>Secure checkout</span>
            <span>Verified sellers</span>
            <span>Buyer protection</span>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 BoardBridge. All rights reserved.</p>
          <div className="footer-badges">
            <span>🔒 Secure Payments</span>
            <span>🚚 Fast Shipping</span>
            <span>↩ Easy Returns</span>
          </div>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
