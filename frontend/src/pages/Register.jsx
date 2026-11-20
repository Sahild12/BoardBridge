import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/useAuth";
import Logo from "../components/common/Logo";

import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  // ==========================================
  // REGISTER
  // ==========================================

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    // Check fields
    if (!name || !email || !password) {
      setError(
        "Please fill in all fields."
      );

      return;
    }

    // Password validation
    if (password.length < 6) {
      setError(
        "Password must be at least 6 characters."
      );

      return;
    }

    // Register account
    setSubmitting(true);
    const result = await register(
      name,
      email,
      password
    );
    setSubmitting(false);

    // Registration failed
    if (!result.success) {
      setError(result.message);

      return;
    }

    // Registration successful
    alert(
      "Account created successfully! Please login."
    );

    // IMPORTANT:
    // Go back to Login page
    navigate("/login");
  };

  return (
    <div className="auth-page">

      <div className="auth-brand-panel">
        <Logo className="auth-logo" />

        <div className="auth-brand-copy">
          <span className="eyebrow">Join BoardBridge</span>
          <h2>Turn spare hardware into your next build's budget.</h2>
          <p>List what you're not using, browse what you need, and trade with makers who get it.</p>
        </div>

      </div>

      <div className="auth-form-panel">
        <div className="register-card">

        <h2>Create Account</h2>

        <p>
          Create your BoardBridge account
        </p>


        {/* ERROR */}

        {error && (
          <div className="register-error">
            {error}
          </div>
        )}


        {/* REGISTER FORM */}

        <form onSubmit={handleSubmit}>

          {/* NAME */}

          <div className="form-group">

            <label htmlFor="name">
              Full Name
            </label>

            <input
              id="name"
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
            />

          </div>


          {/* EMAIL */}

          <div className="form-group">

            <label htmlFor="email">
              Email
            </label>

            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
            />

          </div>


          {/* PASSWORD */}

          <div className="form-group">

            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
            />

          </div>


          {/* CREATE ACCOUNT */}

          <button
            type="submit"
            className="register-button"
            disabled={submitting}
          >
            {submitting ? "Creating Account..." : "Create Account"}
          </button>

        </form>


        {/* LOGIN */}

        <div className="login-link">

          <span>
            Already have an account?
          </span>

          <Link to="/login">
            Login
          </Link>

        </div>

        </div>
      </div>

    </div>
  );
}

export default Register;