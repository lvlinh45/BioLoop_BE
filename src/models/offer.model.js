import mongoose from "mongoose";
import { generateId } from "../utils/generateId.js";

const OfferSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: generateId,
    },
    posting: {
      type: String,
      ref: "Posting",
      required: true,
    },
    buyer: {
      type: String,
      ref: "User",
      required: true,
    },
    offered_price: {
      type: Number,
      required: [true, "Please add an offered price"],
    },
    offered_volume: {
      type: Number,
      required: [true, "Please add an offered volume"],
    },
    status: {
      type: String,
      enum: ["PENDING", "ACCEPTED", "REJECTED"],
      default: "PENDING",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Offer", OfferSchema);
