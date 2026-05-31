import express from "express";
import authRoutes from "./auth.routes.js";
import categoryRoutes from "./category.routes.js";
import postingRoutes from "./posting.routes.js";
import offerRoutes from "./offer.routes.js";
import orderRoutes from "./order.routes.js";
import shipmentRoutes from "./shipment.routes.js";
import disputeRoutes from "./dispute.routes.js";
import reviewRoutes from "./review.routes.js";
import notificationRoutes from "./notification.routes.js";
import chatRoutes from "./chat.routes.js";

const router = express.Router();

router.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "API is healthy" });
});

router.use("/auth", authRoutes);
router.use("/categories", categoryRoutes);
router.use("/postings", postingRoutes);
router.use("/offers", offerRoutes);
router.use("/orders", orderRoutes);
router.use("/shipments", shipmentRoutes);
router.use("/disputes", disputeRoutes);
router.use("/reviews", reviewRoutes);
router.use("/notifications", notificationRoutes);
router.use("/chats", chatRoutes);

export default router;
