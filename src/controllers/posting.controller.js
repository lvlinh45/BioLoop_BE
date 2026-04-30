import asyncHandler from "express-async-handler";
import Posting from "../models/posting.model.js";
import { ROLES } from "../constants/roles.js";
import { getPaginatedResults } from "../utils/pagination.js";

export const getPostings = asyncHandler(async (req, res) => {
  const paginatedResults = await getPaginatedResults(
    Posting, 
    {}, 
    req.query, 
    [{ path: "seller", select: "name email" }, { path: "category", select: "name" }]
  );
  
  res.status(200).json({ success: true, ...paginatedResults });
});

export const getPosting = asyncHandler(async (req, res) => {
  const posting = await Posting.findById(req.params.id).populate("seller", "name email").populate("category", "name");
  if (!posting) {
    return res.status(404).json({ success: false, message: "Posting not found" });
  }
  res.status(200).json({ success: true, data: posting });
});

export const createPosting = asyncHandler(async (req, res) => {
  req.body.seller = req.user.id;

  const posting = await Posting.create(req.body);
  res.status(201).json({ success: true, data: posting });
});

export const updatePosting = asyncHandler(async (req, res) => {
  let posting = await Posting.findById(req.params.id);

  if (!posting) {
    return res.status(404).json({ success: false, message: "Posting not found" });
  }

  if (posting.seller.toString() !== req.user.id && req.user.role !== ROLES.ADMIN) {
    return res.status(401).json({ success: false, message: "Not authorized to update this posting" });
  }

  posting = await Posting.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ success: true, data: posting });
});

export const deletePosting = asyncHandler(async (req, res) => {
  const posting = await Posting.findById(req.params.id);

  if (!posting) {
    return res.status(404).json({ success: false, message: "Posting not found" });
  }

  if (posting.seller.toString() !== req.user.id && req.user.role !== ROLES.ADMIN) {
    return res.status(401).json({ success: false, message: "Not authorized to delete this posting" });
  }

  await Posting.findByIdAndDelete(req.params.id);

  res.status(200).json({ success: true, data: {} });
});
