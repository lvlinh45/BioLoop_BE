import asyncHandler from "express-async-handler";
import Shipment from "../models/shipment.model.js";

import { getPaginatedResults } from "../utils/pagination.js";

export const getShipments = asyncHandler(async (req, res) => {
  const result = await getPaginatedResults(
    Shipment,
    {},
    req.query,
    [
      { path: "order" },
      { path: "carrier", select: "name phone" }
    ]
  );
    
  res.status(200).json({ success: true, count: result.data.length, ...result });
});

export const updateShipmentStatus = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );

  if (!shipment) {
    return res.status(404).json({ success: false, message: "Shipment not found" });
  }

  res.status(200).json({ success: true, data: shipment });
});
