import mongoose from "mongoose";

const OfferSchema = new mongoose.Schema(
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
