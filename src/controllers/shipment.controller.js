import asyncHandler from "express-async-handler";
import Shipment from "../models/shipment.model.js";

export const getShipments = asyncHandler(async (req, res) => {
  const shipments = await Shipment.find().populate("order").populate("driver", "name email");
  res.status(200).json({ success: true, count: shipments.length, data: shipments });
});

export const updateShipmentStatus = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findByIdAndUpdate(req.params.id, { status: req.body.status }, {
    new: true,
    runValidators: true,
  });
  res.status(200).json({ success: true, data: shipment });
});
