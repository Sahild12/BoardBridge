import { Link } from "react-router-dom";
import "./Logo.css";

// ==========================================
// Shared wordmark + circuit-node icon.
// A small trace-and-node motif signals
// "electronics" without illustrating an
// actual board — kept quiet and reused
// nowhere else so it stays a signature.
// ==========================================

function Logo({ className = "" }) {
  return (
    <Link to="/" className={`bb-logo ${className}`}>
      <svg
        className="bb-logo-mark"
        width="30"
        height="30"
        viewBox="0 0 30 30"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="30" height="30" rx="8" fill="#14151A" />
        <path
          d="M8 15H12.5M17.5 15H22M12.5 15C12.5 13.067 14.067 11.5 16 11.5C17.933 11.5 19.5 13.067 19.5 15C19.5 16.933 17.933 18.5 16 18.5C14.067 18.5 12.5 16.933 12.5 15Z"
          stroke="#FF5A1F"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="8" cy="15" r="1.4" fill="#FF5A1F" />
        <circle cx="22" cy="15" r="1.4" fill="#FF5A1F" />
      </svg>

      <span className="bb-logo-text">
        Board<span className="bb-logo-accent">Bridge</span>
      </span>
    </Link>
  );
}

export default Logo;
