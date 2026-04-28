import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    posting: {
      type: mongoose.Schema.ObjectId,
      ref: "Posting",
      required: true,
    },
    buyer: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: true,
    },
    seller: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: true,
    },
    total_amount: {
      type: Number,
      required: true,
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
