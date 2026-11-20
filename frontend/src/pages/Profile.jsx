import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { userApi } from "../api/userApi";
import "./Profile.css";

function Profile() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    location: user?.location || "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        phone: user.phone || "",
        location: user.location || "",
      });
    }
  }, [user]);

  if (!user) {
    return (
      <div className="profile-page">
        <div className="profile-card">
          <h1>Login Required</h1>
          <p>Please login to view your profile.</p>
          <button className="profile-button" onClick={() => navigate("/login")}>
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      await userApi.updateProfile(form);
      await refreshUser();
      setIsEditing(false);
      alert("Profile updated successfully!");
    } catch (err) {
      setError(err.message || "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="profile-page">

      <div className="profile-container">

        <div className="profile-header">
          <div className="profile-avatar">
            {user.name.charAt(0).toUpperCase()}
          </div>

          <div>
            <h1>{user.name}</h1>
            <p>BoardBridge User</p>
          </div>
        </div>

        <div className="profile-card">

          <div className="profile-card-header">
            <h2>Personal Information</h2>

            {!isEditing && (
              <button className="edit-profile-btn" onClick={() => setIsEditing(true)}>
                Edit Profile
              </button>
            )}
          </div>

          {error && <p className="sell-error">{error}</p>}

          <div className="profile-form">

            <div className="profile-field">
              <label>Full Name</label>
              {isEditing ? (
                <input type="text" name="name" value={form.name} onChange={handleChange} />
              ) : (
                <p>{user.name}</p>
              )}
            </div>

            <div className="profile-field">
              <label>Email</label>
              <p>{user.email}</p>
            </div>

            <div className="profile-field">
              <label>Phone</label>
              {isEditing ? (
                <input type="tel" name="phone" value={form.phone} onChange={handleChange} />
              ) : (
                <p>{user.phone || "Not provided"}</p>
              )}
            </div>

            <div className="profile-field">
              <label>Location</label>
              {isEditing ? (
                <input type="text" name="location" value={form.location} onChange={handleChange} />
              ) : (
                <p>{user.location || "Not provided"}</p>
              )}
            </div>

          </div>

          {isEditing ? (
            <div className="profile-actions">
              <button className="cancel-btn" onClick={() => setIsEditing(false)} disabled={saving}>
                Cancel
              </button>
              <button className="save-profile-btn" onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          ) : (
            <div className="profile-actions">
              <button className="profile-button" onClick={() => navigate("/dashboard")}>
                Dashboard
              </button>
              <button className="profile-button" onClick={() => navigate("/sell-hardware")}>
                Sell Hardware
              </button>
              <button className="profile-button logout-button" onClick={handleLogout}>
                Logout
              </button>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default Profile;
