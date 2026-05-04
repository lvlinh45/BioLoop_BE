import mongoose from "mongoose";
import { generateId } from "../utils/generateId.js";

const PostingSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: generateId,
    },
    seller: {
      type: String,
      ref: "User",
      required: true,
    },
    category: {
      type: String,
      ref: "Category",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Please add a title"],
      trim: true,
    },
    description: String,
    // Specifications
    spec_volume: Number,
    spec_unit: {
      type: String,
      enum: ["ton", "kg"],
      default: "kg",
    },
    spec_moisture: Number,
    spec_impurity_ratio: Number,
    spec_harvest_date: Date,
    spec_expired_at: Date,
    // AI Grading Result
    ai_status: {
      type: String,
      enum: ["PENDING", "VERIFIED", "REJECTED"],
      default: "PENDING",
    },
    ai_confidence_score: Number,
    ai_report_url: String,
    price_per_unit: {
      type: Number,
      required: [true, "Please add a price"],
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        index: "2dsphere",
      },
    },
    images: [String],
    status: {
      type: String,
      enum: ["ACTIVE", "SOLD", "EXPIRED"],
      default: "ACTIVE",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Posting", PostingSchema);
