import mongoose from "mongoose";
import { generateId } from "../utils/generateId.js";

const MessageSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: generateId,
    },
    sender: {
      type: String,
      ref: "User",
      required: true,
    },
    recipient: {
      type: String,
      ref: "User",
      required: true,
    },
    conversationId: {
      type: String,
      required: true,
      index: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Message", MessageSchema);
