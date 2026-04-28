import asyncHandler from "express-async-handler";
import Dispute from "../models/dispute.model.js";

export const getDisputes = asyncHandler(async (req, res) => {
  const disputes = await Dispute.find().populate("order").populate("reporter", "name email");
  res.status(200).json({ success: true, count: disputes.length, data: disputes });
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
