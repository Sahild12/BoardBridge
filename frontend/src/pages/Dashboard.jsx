import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { userApi } from "../api/userApi";
import { normalizeProduct } from "../utils/format";
import "./Dashboard.css";

function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    userApi
      .getDashboard()
      .then((res) => setData(res.data))
      .catch((err) => setError(err.message || "Could not load your dashboard."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-header">
          <h1>Dashboard</h1>
        </div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-header">
          <h1>Dashboard</h1>
        </div>
        <p className="sell-error">{error}</p>
      </div>
    );
  }

  const recentListings = (data.recentListings || []).map(normalizeProduct);

  return (
    <div className="dashboard-page">

      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>An overview of your BoardBridge activity.</p>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h2>{data.totalListings}</h2>
          <p>Total Listings</p>
        </div>
        <div className="dashboard-card">
          <h2>{data.activeListings}</h2>
          <p>Active Listings</p>
        </div>
        <div className="dashboard-card">
          <h2>{data.soldProducts}</h2>
          <p>Sold Products</p>
        </div>
        <div className="dashboard-card">
          <h2>{data.totalOrders}</h2>
          <p>Total Orders</p>
        </div>
        <div className="dashboard-card">
          <h2>₹{data.totalRevenue}</h2>
          <p>Revenue</p>
        </div>
      </div>

      <div className="dashboard-section">
        <h2>Recent Listings</h2>

        {recentListings.length === 0 ? (
          <p>You haven't listed any hardware yet. <Link to="/sell-hardware">List one now</Link>.</p>
        ) : (
          <ul className="dashboard-list">
            {recentListings.map((product) => (
              <li key={product.id}>
                <Link to={`/products/${product.id}`}>{product.name}</Link>
                <span> — ₹{product.price} — {product.status === "ACTIVE" ? "Active" : "Sold"}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="dashboard-section">
        <h2>Recent Orders</h2>

        {(data.recentOrders || []).length === 0 ? (
          <p>You haven't placed any orders yet.</p>
        ) : (
          <ul className="dashboard-list">
            {data.recentOrders.map((order) => (
              <li key={order._id}>
                Order #{order._id.slice(-6).toUpperCase()} — ₹{order.totalAmount} — {order.status}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
