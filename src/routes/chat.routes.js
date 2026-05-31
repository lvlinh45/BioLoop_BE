import express from "express";
import {
  getConversations,
  getMessages,
  sendMessage,
} from "../controllers/chat.controller.js";
import { protect } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.route("/conversations").get(getConversations);
router.route("/messages/:conversationId").get(getMessages);
router.route("/").post(sendMessage);

export default router;
