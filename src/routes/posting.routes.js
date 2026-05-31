import express from "express";
import {
  getPostings,
  getPosting,
  createPosting,
  updatePosting,
  deletePosting,
  getMyPostings,
} from "../controllers/posting.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";

const router = express.Router();

// Public routes
router.route("/").get(getPostings);
router.route("/:id").get(getPosting);

// Protected routes
router.get("/seller/my", protect, authorize("SELLER", "ADMIN"), getMyPostings);

router
  .route("/")
  .post(
    protect,
    authorize("SELLER", "ADMIN"),
    upload.array("images", 5),
    createPosting
  );

router
  .route("/:id")
  .put(
    protect,
    authorize("SELLER", "ADMIN"),
    upload.array("images", 5),
    updatePosting
  )
  .delete(protect, authorize("SELLER", "ADMIN"), deletePosting);

export default router;
