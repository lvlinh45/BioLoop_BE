import express from "express";
import { getShipments, updateShipmentStatus } from "../controllers/shipment.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.route("/").get(authorize("ADMIN", "LOGISTICS"), getShipments);
router.route("/:id").put(authorize("ADMIN", "LOGISTICS"), updateShipmentStatus);

export default router;
