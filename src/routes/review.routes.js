import express from "express";
import {
  getReviews,
  getReview,
  createReview,
  deleteReview,
} from "../controllers/review.controller.js";
import { protect } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Public: browse reviews
router.get("/", getReviews);
router.get("/:id", getReview);

// Protected: create/delete reviews
router.post("/", protect, createReview);
router.delete("/:id", protect, deleteReview);

export default router;
