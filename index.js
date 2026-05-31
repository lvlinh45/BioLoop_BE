import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import mongoSanitize from "express-mongo-sanitize";
import hpp from "hpp";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./src/config/db.js";
import { errorHandler } from "./src/middlewares/error.middleware.js";
import { setupSwagger } from "./src/config/swagger.js";
import routes from "./src/routes/index.js";
import { setupSocket } from "./src/config/socket.js";

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Swagger setup
setupSwagger(app);

// Body parser
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Cookie parser
app.use(cookieParser());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Dev logging middleware
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.use(cors({
  origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true,
  credentials: true
}));

app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginOpenerPolicy: { policy: "unsafe-none" },
}));
app.use(mongoSanitize());
app.use(hpp());

// Static folders
app.use(express.static("public"));
app.use("/images", express.static("images"));
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));

import { rateLimiter } from "./src/middlewares/rateLimit.middleware.js";

// Mount routes with rate limit protection
app.use("/api/v1", rateLimiter, routes);

// Error handler middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Setup Socket.io
setupSocket(server);

// Handle unhandled promise rejections
process.on("unhandledRejection", (err, promise) => {
  console.log(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
