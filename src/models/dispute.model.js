import mongoose from "mongoose";

const DisputeSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.ObjectId,
      ref: "Order",
      required: true,
    },
    reporter: {
      type: mongoose.Schema.ObjectId,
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
