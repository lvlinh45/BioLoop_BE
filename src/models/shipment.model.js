import mongoose from "mongoose";
import { generateId } from "../utils/generateId.js";

const ShipmentSchema = new mongoose.Schema(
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
    driver: {
      type: String,
      ref: "User",
    },
    pickup_point: {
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
    delivery_point: {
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
    optimized_path: [
      {
        type: [Number],
      },
    ],
    distance_km: Number,
    co2_reduced_kg: Number,
    status: {
      type: String,
      enum: ["PICKING_UP", "IN_TRANSIT", "DELIVERED"],
      default: "PICKING_UP",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Shipment", ShipmentSchema);
