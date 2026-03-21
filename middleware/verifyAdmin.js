// middleware/verifyAdmin.js
// Protects all /admin/* routes
// Usage: verifyAdmin(req, res, next)

const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.ADMIN_JWT_SECRET || "bookmyshow_admin_secret_2026";

/**
 * Extracts token from Authorization header
 * Expected format: "Bearer <token>"
 */
function extractToken(req) {
  const auth = req.headers["authorization"] || "";
  if (auth.startsWith("Bearer ")) return auth.slice(7);
  return null;
}

/**
 * Middleware — call this before any admin controller
 * If valid → calls next()
 * If invalid → sends 401
 */
function verifyAdmin(req, res, next) {
  const token = extractToken(req);

  if (!token) {
    res.writeHead(401, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ error: "No token — admin login required" }));
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== "admin") {
      res.writeHead(403, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: "Access denied — not an admin" }));
    }
    req.admin = decoded;
    next();
  } catch (err) {
    res.writeHead(401, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Invalid or expired token — please login again" }));
  }
}

module.exports = { verifyAdmin, JWT_SECRET };