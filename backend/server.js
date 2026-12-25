import "dotenv/config";
import path from "node:path";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { logger } from "./src/middleware/logger.js";
import { notFound } from "./src/middleware/notfound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { initDb } from "./src/config/initDb.js";
import { UPLOAD_ROOT } from "./src/config/paths.js";
import { protect, authorize } from "./src/middleware/authMiddleware.js";
import authRoutes from "./src/routes/authRoutes.js";
import profileRoutes from "./src/routes/profileRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";
import tourismRoutes from "./src/routes/tourismRoutes.js";
import destinationRoutes from "./src/routes/destinationRoutes.js";
import itineraryRoutes from "./src/routes/itineraryRoutes.js";
import guideRoutes from "./src/routes/guideRoutes.js";
import documentRoutes from "./src/routes/documentRoutes.js";
import reviewRoutes from "./src/routes/reviewRoutes.js";

const app = express();
const PORT = Number(process.env.PORT) || 8000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());
app.use(logger);
app.use(
  "/uploads/avatars",
  express.static(path.join(UPLOAD_ROOT, "avatars"), { maxAge: "7d" })
);
app.use(
  "/uploads/destinations",
  express.static(path.join(UPLOAD_ROOT, "destinations"), { maxAge: "7d" })
);
app.use(
  "/uploads/reviews",
  express.static(path.join(UPLOAD_ROOT, "reviews"), { maxAge: "7d" })
);
app.use(
  "/uploads/documents",
  protect,
  express.static(path.join(UPLOAD_ROOT, "documents"), { maxAge: "1d" })
);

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
app.use("/api/profile", protect, profileRoutes);
app.use("/api/admin", protect, authorize("admin"), adminRoutes);
app.use("/api/tourism", tourismRoutes);
app.use("/api/destinations", destinationRoutes);
app.use("/api/itineraries", protect, itineraryRoutes);
app.use("/api/guides", protect, guideRoutes);
app.use("/api/documents", protect, documentRoutes);
app.use("/api/reviews", reviewRoutes);

app.get("/api/about", (req, res) => {
  res.json({
    project: "Visit Nepal - Bagmati Pradesh Tourism Portal",
    version: "v1.1.0",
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
