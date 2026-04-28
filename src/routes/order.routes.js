import express from "express";
import { getOrders, getOrder, createOrder, updateOrderStatus } from "../controllers/order.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.route("/").get(getOrders).post(authorize("BUYER", "ADMIN"), createOrder);
router.route("/:id").get(getOrder).put(authorize("ADMIN", "SELLER", "BUYER"), updateOrderStatus);

export default router;
