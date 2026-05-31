import asyncHandler from "express-async-handler";
import Dispute from "../models/dispute.model.js";

import { getPaginatedResults } from "../utils/pagination.js";

export const getDisputes = asyncHandler(async (req, res) => {
  const result = await getPaginatedResults(
    Dispute,
    {},
    req.query,
    [
      { path: "order" },
      { path: "reporter", select: "name email" }
    ]
  );
  res.status(200).json({ success: true, count: result.data.length, ...result });
});

export const createDispute = asyncHandler(async (req, res) => {
  req.body.reporter = req.user.id;
  const dispute = await Dispute.create(req.body);
  res.status(201).json({ success: true, data: dispute });
});

export const resolveDispute = asyncHandler(async (req, res) => {
  const dispute = await Dispute.findByIdAndUpdate(req.params.id, { 
    status: "RESOLVED",
    admin_note: req.body.admin_note 
  }, {
    new: true,
    runValidators: true,
  });
  res.status(200).json({ success: true, data: dispute });
});
