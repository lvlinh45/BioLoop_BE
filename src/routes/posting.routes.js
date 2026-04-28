import express from "express";
import {
  getPostings,
  getPosting,
  createPosting,
  updatePosting,
  deletePosting,
} from "../controllers/posting.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router
  .route("/")
  .get(getPostings)
  .post(protect, authorize("SELLER", "ADMIN"), createPosting);

router
  .route("/:id")
  .get(getPosting)
  .put(protect, authorize("SELLER", "ADMIN"), updatePosting)
  .delete(protect, authorize("SELLER", "ADMIN"), deletePosting);

export default router;
