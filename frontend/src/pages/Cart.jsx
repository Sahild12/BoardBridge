import { useCart } from "../context/userCart";
import { useNavigate, Link } from "react-router-dom";
import "./Cart.css";

function Cart() {
  const navigate = useNavigate();

  const {
    cart,
    loading,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
  } = useCart();

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const shippingFee = cart.length > 0 ? 50 : 0;
  const total = subtotal + shippingFee;

  if (loading) {
    return (
      <div className="cart-page">
        <h1>Your Cart</h1>
        <p className="state-message">Loading your cart...</p>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="cart-page">
        <h1>Your Cart</h1>

        <div className="empty-cart">
          <span className="empty-cart-icon">🛒</span>
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added any hardware yet.</p>
          <Link to="/products" className="btn btn-primary">Explore Products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">

      <h1>Your Cart</h1>

      <div className="cart-layout">

        <div className="cart-items">

          {cart.map((item) => (
            <div className="cart-item" key={item.id}>

              <img
                src={item.image}
                alt={item.name}
                className="cart-item-image"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600";
                }}
              />

              <div className="cart-item-info">

                <div className="cart-item-top">
                  <h2>{item.name}</h2>
                  <button
                    className="remove-button"
                    onClick={() => removeFromCart(item.id)}
                    aria-label="Remove item"
                  >
                    🗑
                  </button>
                </div>

                <p className="cart-item-price">₹{item.price}</p>

                <div className="quantity-section">

                  <div className="quantity-controls">
                    <button
                      className="quantity-button"
                      onClick={() => decreaseQuantity(item.id)}
                    >
                      −
                    </button>

                    <span className="quantity">{item.quantity}</span>

                    <button
                      className="quantity-button"
                      onClick={() => increaseQuantity(item.id)}
                    >
                      +
                    </button>
                  </div>

                  <span className="cart-item-line-total">
                    ₹{item.price * item.quantity}
                  </span>

                </div>

              </div>

            </div>
          ))}

        </div>

        <div className="cart-summary">

          <h2>Order Summary</h2>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{subtotal}</span>
          </div>

          <div className="summary-row">
            <span>Shipping</span>
            <span>₹{shippingFee}</span>
          </div>

          <div className="summary-row summary-total">
            <span>Total</span>
            <span>₹{total}</span>
          </div>

          <button
            className="btn btn-primary checkout-button"
            onClick={() => navigate("/checkout")}
          >
            Proceed to Checkout
          </button>

          <Link to="/products" className="continue-shopping-link">
            ← Continue Shopping
          </Link>

        </div>

      </div>

    </div>
  );
}

export default Cart;
