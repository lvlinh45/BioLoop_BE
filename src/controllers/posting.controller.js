import asyncHandler from "express-async-handler";
import Posting from "../models/posting.model.js";

// @desc    Get all postings
// @route   GET /api/v1/postings
// @access  Public
export const getPostings = asyncHandler(async (req, res) => {
  const postings = await Posting.find().populate("seller", "name email").populate("category", "name");
  res.status(200).json({ success: true, count: postings.length, data: postings });
});

// @desc    Get single posting
// @route   GET /api/v1/postings/:id
// @access  Public
export const getPosting = asyncHandler(async (req, res) => {
  const posting = await Posting.findById(req.params.id).populate("seller", "name email").populate("category", "name");
  if (!posting) {
    return res.status(404).json({ success: false, message: "Posting not found" });
  }
  res.status(200).json({ success: true, data: posting });
});

// @desc    Create new posting
// @route   POST /api/v1/postings
// @access  Private/Seller
export const createPosting = asyncHandler(async (req, res) => {
  // Add user to req.body
  req.body.seller = req.user.id;

  const posting = await Posting.create(req.body);
  res.status(201).json({ success: true, data: posting });
});

// @desc    Update posting
// @route   PUT /api/v1/postings/:id
// @access  Private/Seller
export const updatePosting = asyncHandler(async (req, res) => {
  let posting = await Posting.findById(req.params.id);

  if (!posting) {
    return res.status(404).json({ success: false, message: "Posting not found" });
  }

  // Make sure user is posting owner or admin
  if (posting.seller.toString() !== req.user.id && req.user.role !== "ADMIN") {
    return res.status(401).json({ success: false, message: "Not authorized to update this posting" });
  }

  posting = await Posting.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({ success: true, data: posting });
});

// @desc    Delete posting
// @route   DELETE /api/v1/postings/:id
// @access  Private/Seller
export const deletePosting = asyncHandler(async (req, res) => {
  const posting = await Posting.findById(req.params.id);

  if (!posting) {
    return res.status(404).json({ success: false, message: "Posting not found" });
  }

  // Make sure user is posting owner or admin
  if (posting.seller.toString() !== req.user.id && req.user.role !== "ADMIN") {
    return res.status(401).json({ success: false, message: "Not authorized to delete this posting" });
  }

  await Posting.findByIdAndDelete(req.params.id);

  res.status(200).json({ success: true, data: {} });
});
