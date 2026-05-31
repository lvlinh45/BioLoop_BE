import asyncHandler from "express-async-handler";
import Review from "../models/review.model.js";
import Order from "../models/order.model.js";
import { ROLES } from "../constants/roles.js";
import { getPaginatedResults } from "../utils/pagination.js";
import { createNotification } from "../utils/notification.js";
import { updateCreditScore } from "../utils/creditScore.js";

// @desc    Get reviews for a user
// @route   GET /api/v1/reviews
// @access  Public
export const getReviews = asyncHandler(async (req, res) => {
  const query = {};

  // Filter by reviewee (user being reviewed)
  if (req.query.reviewee) {
    query.reviewee = req.query.reviewee;
  }

  // Filter by reviewer
  if (req.query.reviewer) {
    query.reviewer = req.query.reviewer;
  }

  // Filter by rating
  if (req.query.minRating) {
    query.rating = { ...query.rating, $gte: Number(req.query.minRating) };
  }
  if (req.query.maxRating) {
    query.rating = { ...query.rating, $lte: Number(req.query.maxRating) };
  }

  const paginatedResults = await getPaginatedResults(
    Review,
    query,
    req.query,
    [
      { path: "reviewer", select: "name profile_company_name" },
      { path: "reviewee", select: "name profile_company_name" },
      { path: "order", select: "total_amount status createdAt" },
    ]
  );

  res.status(200).json({ success: true, ...paginatedResults });
});

// @desc    Get a single review
// @route   GET /api/v1/reviews/:id
// @access  Public
export const getReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id)
    .populate("reviewer", "name profile_company_name")
    .populate("reviewee", "name profile_company_name")
    .populate("order", "total_amount status createdAt");

  if (!review) {
    return res.status(404).json({ success: false, message: "Review not found" });
  }

  res.status(200).json({ success: true, data: review });
});

// @desc    Create a review for a completed order
// @route   POST /api/v1/reviews
// @access  Private
export const createReview = asyncHandler(async (req, res) => {
  const { order: orderId, rating, comment } = req.body;

  // Verify order exists and is COMPLETED
  const order = await Order.findById(orderId);
  if (!order) {
    return res.status(404).json({ success: false, message: "Order not found" });
  }
  if (order.status !== "COMPLETED") {
    return res.status(400).json({ success: false, message: "Can only review completed orders" });
  }

  // Determine reviewer and reviewee
  const isBuyer = order.buyer.toString() === req.user.id;
  const isSeller = order.seller.toString() === req.user.id;

  if (!isBuyer && !isSeller) {
    return res.status(403).json({ success: false, message: "You are not part of this order" });
  }

  const reviewee = isBuyer ? order.seller : order.buyer;

  // Check for duplicate review
  const existingReview = await Review.findOne({ order: orderId, reviewer: req.user.id });
  if (existingReview) {
    return res.status(400).json({ success: false, message: "You have already reviewed this order" });
  }

  const review = await Review.create({
    order: orderId,
    reviewer: req.user.id,
    reviewee,
    rating,
    comment,
  });

  // Update credit score based on rating
  if (rating >= 4) {
    await updateCreditScore(reviewee, "POSITIVE_REVIEW");
  } else if (rating <= 2) {
    await updateCreditScore(reviewee, "NEGATIVE_REVIEW");
  }

  // Notify the reviewee
  await createNotification({
    recipient: reviewee,
    type: "NEW_REVIEW",
    title: "Bạn nhận được đánh giá mới",
    message: `${req.user.name} đã đánh giá bạn ${rating}/5 sao.`,
    ref_model: "Review",
    ref_id: review._id,
  });

  const populatedReview = await Review.findById(review._id)
    .populate("reviewer", "name profile_company_name")
    .populate("reviewee", "name profile_company_name");

  res.status(201).json({ success: true, data: populatedReview });
});

// @desc    Delete a review (admin only or reviewer)
// @route   DELETE /api/v1/reviews/:id
// @access  Private
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    return res.status(404).json({ success: false, message: "Review not found" });
  }

  if (review.reviewer.toString() !== req.user.id && req.user.role !== ROLES.ADMIN) {
    return res.status(403).json({ success: false, message: "Not authorized to delete this review" });
  }

  await Review.findByIdAndDelete(req.params.id);

  res.status(200).json({ success: true, data: {} });
});
