const jwt = require("jsonwebtoken");

// ==========================================
// GENERATE JWT
// Payload only ever contains the user id -
// never sensitive fields like password.
// ==========================================

function generateToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
}

module.exports = generateToken;
