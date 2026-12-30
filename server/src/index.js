import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = Number(process.env.PORT) || 5001;

async function startServer() {
  try {
    if (process.env.MONGODB_URI) {
      await connectDB();
      console.log("Connected to MongoDB");
    } else {
      console.warn("MONGODB_URI not set — database routes will fail until configured");
    }

    const server = app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });

    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        console.error(
          `Port ${PORT} is already in use (note: macOS AirPlay Receiver uses port 5000). Set a different PORT in server/.env.`
        );
      } else {
        console.error("Server error:", error);
      }
      process.exit(1);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
