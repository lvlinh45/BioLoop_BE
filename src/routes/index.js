import express from "express";
import authRoutes from "./auth.routes.js";

const router = express.Router();

router.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "API is healthy" });
});

router.use("/auth", authRoutes);

export default router;
