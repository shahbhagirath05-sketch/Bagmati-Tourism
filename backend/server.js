import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import { logger } from "./src/middleware/logger.js";
import { notFound } from "./src/middleware/notfound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { initDb } from "./src/config/initDb.js";
import { protect } from "./src/middleware/authMiddleware.js";
import authRoutes from "./src/routes/authRoutes.js";
import tourismRoutes from "./src/routes/tourismRoutes.js";
import itineraryRoutes from "./src/routes/itineraryRoutes.js";

const app = express();
const PORT = Number(process.env.PORT) || 8000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", CLIENT_URL);
  res.header("Access-Control-Allow-Credentials", "true");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json());
app.use(cookieParser());
app.use(logger);

app.get("/", (req, res) => {
  res.send("Visit Nepal - Bagmati Pradesh API says namaste");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Visit Nepal Bagmati server is healthy",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/tourism", tourismRoutes);
app.use("/api/itineraries", protect, itineraryRoutes);

app.get("/api/about", (req, res) => {
  res.json({
    project: "Visit Nepal - Bagmati Pradesh Tourism Portal",
    version: "v1.0.0",
  });
});

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await initDb();
    app.listen(PORT, () => {
      console.log(`Server running on ${PORT}`);
    });
  } catch (error) {
    console.error("Could not start the server", error.message);
    process.exitCode = 1;
  }
}

start();
