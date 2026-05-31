import express from "express";
import {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  getOrderStats,
  simulatePayment,
} from "../controllers/order.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.get("/stats", authorize("ADMIN"), getOrderStats);

router.route("/").get(getOrders).post(authorize("BUYER", "ADMIN"), createOrder);

router.route("/:id").get(getOrder);
router.put("/:id/status", authorize("ADMIN", "SELLER", "BUYER"), updateOrderStatus);
router.put("/:id/simulate-payment", authorize("BUYER", "ADMIN"), simulatePayment);

export default router;
