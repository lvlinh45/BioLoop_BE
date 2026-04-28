import mongoose from "mongoose";

const ShipmentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.ObjectId,
      ref: "Order",
      required: true,
    },
    driver: {
      type: mongoose.Schema.ObjectId,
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
