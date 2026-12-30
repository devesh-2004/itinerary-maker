import mongoose from "mongoose";

let cached = global._mongooseConn;
if (!cached) {
  cached = global._mongooseConn = { conn: null, promise: null };
}

/**
 * Connect to MongoDB Atlas and cache the connection across serverless invocations.
 */
export async function connectDB() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    const err = new Error("MONGODB_URI environment variable is not configured");
    err.statusCode = 500;
    throw err;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
      })
      .then((mongooseInstance) => mongooseInstance);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    cached.conn = null;
    throw error;
  }

  return cached.conn;
}

/**
 * Return current Mongoose connection state for health checks.
 */
export function getDbStatus() {
  return mongoose.connection.readyState === 1 ? "connected" : "disconnected";
}

/**
 * Express middleware ensuring MongoDB is connected before DB-backed handlers run.
 */
export async function ensureDb(_req, _res, next) {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
}
