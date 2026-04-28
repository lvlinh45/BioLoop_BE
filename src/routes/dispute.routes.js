import express from "express";
import { getDisputes, createDispute, resolveDispute } from "../controllers/dispute.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.route("/").get(authorize("ADMIN"), getDisputes).post(createDispute);
router.route("/:id/resolve").put(authorize("ADMIN"), resolveDispute);

export default router;
