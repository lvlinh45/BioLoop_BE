import express from "express";
import { getOffers, createOffer, updateOfferStatus } from "../controllers/offer.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.route("/").get(getOffers).post(authorize("BUYER", "ADMIN"), createOffer);
router.route("/:id").put(authorize("SELLER", "ADMIN"), updateOfferStatus);

export default router;
