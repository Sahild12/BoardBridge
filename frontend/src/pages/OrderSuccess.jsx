import { Link, useNavigate } from "react-router-dom";
import "./OrderSuccess.css";

function OrderSuccess() {
  const navigate = useNavigate();

  return (
    <div className="order-success">

      <div className="order-success-icon">✓</div>

      <h1>Order Placed Successfully!</h1>

      <p>
        Thank you for shopping with BoardBridge.
        Your order has been placed and the seller has been notified.
      </p>

      <div className="order-success-actions">
        <button className="btn btn-primary" onClick={() => navigate("/products")}>
          Continue Shopping
        </button>

        <Link to="/dashboard" className="btn btn-outline">
          View My Orders
        </Link>
      </div>

    </div>
  );
}

export default OrderSuccess;
