import express from "express";
import {
  getOffers,
  getOffer,
  getOffersByPosting,
  createOffer,
  updateOfferStatus,
} from "../controllers/offer.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.route("/").get(getOffers).post(authorize("BUYER", "ADMIN"), createOffer);

router.get("/posting/:postingId", authorize("SELLER", "ADMIN"), getOffersByPosting);

router
  .route("/:id")
  .get(getOffer)
  .put(authorize("SELLER", "ADMIN"), updateOfferStatus);

export default router;
