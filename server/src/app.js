import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { connectDB, getDbStatus, ensureDb } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import tripRoutes from "./routes/trips.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.set("trust proxy", 1);

function getAllowedOrigins() {
  const configured = (process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  if (process.env.NODE_ENV !== "production") {
    for (const localOrigin of ["http://localhost:8080", "http://localhost:5173"]) {
      if (!configured.includes(localOrigin)) {
        configured.push(localOrigin);
      }
    }
  }

  return configured;
}

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }
      const allowed = getAllowedOrigins();
      if (allowed.includes(origin.replace(/\/+$/, ""))) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api", apiLimiter);

app.get("/api/health", async (_req, res) => {
  if (getDbStatus() !== "connected" && process.env.MONGODB_URI) {
    try {
      await connectDB();
    } catch {
      // Leave status as disconnected if MongoDB cannot be reached
    }
  }

  res.json({
    status: "ok",
    db: getDbStatus(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/trips", ensureDb, tripRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
