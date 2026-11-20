import { useState, useEffect } from "react";

// ==========================================
// Purely cosmetic countdown to local midnight,
// resets every day. No fake product data or
// invented discount numbers attached to it —
// just a light "today's launch offer" nudge.
// ==========================================

function getTimeLeft() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);

  const diff = Math.max(0, midnight - now);

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { hours, minutes, seconds };
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function CountdownTimer() {
  const [time, setTime] = useState(getTimeLeft());

  useEffect(() => {
    const interval = setInterval(() => setTime(getTimeLeft()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="countdown-timer" aria-label="Offer ends at midnight">
      <div className="countdown-unit">
        <span>{pad(time.hours)}</span>
        <small>Hrs</small>
      </div>
      <span className="countdown-colon">:</span>
      <div className="countdown-unit">
        <span>{pad(time.minutes)}</span>
        <small>Min</small>
      </div>
      <span className="countdown-colon">:</span>
      <div className="countdown-unit">
        <span>{pad(time.seconds)}</span>
        <small>Sec</small>
      </div>
    </div>
  );
}

export default CountdownTimer;
