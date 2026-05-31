import mongoose from "mongoose";
import { generateId } from "../utils/generateId.js";

const OrderSchema = new mongoose.Schema(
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
    seller: {
      type: String,
      ref: "User",
      required: true,
    },
    total_amount: {
      type: Number,
      required: true,
    },
    offer_price: {
      type: Number,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    notes: {
      type: String,
      default: "",
    },
    escrow_status: {
      type: String,
      enum: ["PENDING", "HELD", "RELEASED", "REFUNDED"],
      default: "PENDING",
    },
    payment_ref: String,
    // E-Contract
    contract_hash: String,
    contract_pdf_url: String,
    status: {
      type: String,
      enum: ["CONFIRMED", "SHIPPING", "COMPLETED", "DISPUTED"],
      default: "CONFIRMED",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Order", OrderSchema);
