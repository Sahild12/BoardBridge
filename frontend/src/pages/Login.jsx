import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/useAuth";
import Logo from "../components/common/Logo";

import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  // ==========================================
  // LOGIN
  // ==========================================

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    // Check empty fields
    if (!email || !password) {
      setError(
        "Please enter your email and password."
      );

      return;
    }

    // Login
    setSubmitting(true);
    const result = await login(
      email,
      password
    );
    setSubmitting(false);


    // Login failed
    if (!result.success) {
      setError(result.message);

      return;
    }
    

    // Login successful
    navigate("/");
  };

  return (
    <div className="auth-page">

      <div className="auth-brand-panel">
        <Logo className="auth-logo" />

        <div className="auth-brand-copy">
          <span className="eyebrow">Welcome back</span>
          <h2>Pick up right where you left off.</h2>
          <p>Track your listings, manage orders and keep building — BoardBridge remembers everything.</p>
        </div>

      </div>

      <div className="auth-form-panel">
        <div className="login-card">

          <h2>Welcome Back</h2>

          <p>
            Login to your BoardBridge account
          </p>


          {/* ERROR */}

          {error && (
            <div className="login-error">
              {error}
            </div>
          )}


          {/* LOGIN FORM */}

          <form onSubmit={handleSubmit}>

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
                placeholder="Enter your password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
              />

            </div>


            {/* LOGIN BUTTON */}

            <button
              type="submit"
              className="login-button"
              disabled={submitting}
            >
              {submitting ? "Logging in..." : "Login"}
            </button>

          </form>


          {/* REGISTER */}

          <div className="register-link">

            <span>
              Don't have an account?
            </span>

            <Link to="/register">
              Create Account
            </Link>

          </div>

        </div>
      </div>

    </div>
  );
}

export default Login;