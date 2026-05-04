import mongoose from "mongoose";
import { generateId } from "../utils/generateId.js";

const DisputeSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: generateId,
    },
    order: {
      type: String,
      ref: "Order",
      required: true,
    },
    reporter: {
      type: String,
      ref: "User",
      required: true,
    },
    reason: {
      type: String,
      required: [true, "Please add a reason for the dispute"],
    },
    evidence_urls: [String],
    admin_note: String,
    status: {
      type: String,
      enum: ["OPEN", "PROCESSING", "RESOLVED"],
      default: "OPEN",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Dispute", DisputeSchema);
