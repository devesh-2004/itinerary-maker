import jwt from "jsonwebtoken";
import User from "../models/User.js";

/**
 * Extract JWT from Authorization Bearer header or httpOnly cookie.
 */
function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  if (req.cookies?.token) {
    return req.cookies.token;
  }
  return null;
}

async function resolveUserFromToken(token) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    const err = new Error("JWT_SECRET environment variable is not configured");
    err.statusCode = 500;
    throw err;
  }

  const decoded = jwt.verify(token, secret);
  return User.findById(decoded.userId).select("-passwordHash");
}

/**
 * Require valid JWT (Bearer header or httpOnly cookie) and attach req.user.
 */
export async function requireAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const user = await resolveUserFromToken(token);
    if (!user) {
      return res.status(401).json({ message: "Session is no longer valid" });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
    next(error);
  }
}

/**
 * Attach req.user when a valid JWT is present without rejecting anonymous requests.
 */
export async function optionalAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return next();
    }

    const user = await resolveUserFromToken(token);
    if (user) {
      req.user = user;
    }
    next();
  } catch {
    next();
  }
}
