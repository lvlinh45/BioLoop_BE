import asyncHandler from "express-async-handler";
import Offer from "../models/offer.model.js";
import Posting from "../models/posting.model.js";
import Order from "../models/order.model.js";
import { ROLES } from "../constants/roles.js";
import { getPaginatedResults } from "../utils/pagination.js";
import { createNotification } from "../utils/notification.js";
import { updateCreditScore } from "../utils/creditScore.js";

// @desc    Get all offers (filterable)
// @route   GET /api/v1/offers
// @access  Private
export const getOffers = asyncHandler(async (req, res) => {
  const query = {};

  // Filter by posting
  if (req.query.posting) {
    query.posting = req.query.posting;
  }

  // Filter by status
  if (req.query.status) {
    query.status = req.query.status;
  }

  // For BUYER: only see their own offers
  if (req.user.role === ROLES.BUYER) {
    query.buyer = req.user.id;
  }

  // For SELLER: only see offers on their postings
  if (req.user.role === ROLES.SELLER) {
    const sellerPostings = await Posting.find({ seller: req.user.id }).select("_id");
    const postingIds = sellerPostings.map((p) => p._id);
    query.posting = { $in: postingIds };
  }

  const paginatedResults = await getPaginatedResults(
    Offer,
    query,
    req.query,
    [
      { path: "posting", select: "title price_per_unit spec_unit images status" },
      { path: "buyer", select: "name email phone profile_company_name rating_average credit_score" },
    ]
  );

  res.status(200).json({ success: true, ...paginatedResults });
});

// @desc    Get offers for a specific posting (seller view)
// @route   GET /api/v1/offers/posting/:postingId
// @access  Private (SELLER owner, ADMIN)
export const getOffersByPosting = asyncHandler(async (req, res) => {
  const posting = await Posting.findById(req.params.postingId);

  if (!posting) {
    return res.status(404).json({ success: false, message: "Posting not found" });
  }

  // Only the posting owner or admin can view offers
  if (posting.seller.toString() !== req.user.id && req.user.role !== ROLES.ADMIN) {
    return res.status(403).json({ success: false, message: "Not authorized to view offers for this posting" });
  }

  const paginatedResults = await getPaginatedResults(
    Offer,
    { posting: req.params.postingId },
    req.query,
    [{ path: "buyer", select: "name email phone profile_company_name rating_average credit_score" }]
  );

  res.status(200).json({ success: true, ...paginatedResults });
});

// @desc    Create an offer on a posting
// @route   POST /api/v1/offers
// @access  Private (BUYER)
export const createOffer = asyncHandler(async (req, res) => {
  req.body.buyer = req.user.id;

  // Verify posting exists and is ACTIVE
  const posting = await Posting.findById(req.body.posting);
  if (!posting) {
    return res.status(404).json({ success: false, message: "Posting not found" });
  }
  if (posting.status !== "ACTIVE") {
    return res.status(400).json({ success: false, message: "This posting is no longer active" });
  }

  // Prevent seller from bidding on their own posting
  if (posting.seller.toString() === req.user.id) {
    return res.status(400).json({ success: false, message: "You cannot make an offer on your own posting" });
  }

  // Check for existing PENDING offer by the same buyer on the same posting
  const existingOffer = await Offer.findOne({
    posting: req.body.posting,
    buyer: req.user.id,
    status: "PENDING",
  });
  if (existingOffer) {
    return res.status(400).json({ success: false, message: "You already have a pending offer on this posting" });
  }

  const offer = await Offer.create(req.body);

  // Notify seller about new offer
  await createNotification({
    recipient: posting.seller,
    type: "NEW_OFFER",
    title: "Bạn nhận được báo giá mới",
    message: `${req.user.name} đã đặt giá ${offer.offered_price}/${posting.spec_unit || "kg"} cho "${posting.title}"`,
    ref_model: "Offer",
    ref_id: offer._id,
  });

  const populatedOffer = await Offer.findById(offer._id)
    .populate("posting", "title price_per_unit")
    .populate("buyer", "name email");

  res.status(201).json({ success: true, data: populatedOffer });
});

// @desc    Update offer status (accept/reject)
// @route   PUT /api/v1/offers/:id
// @access  Private (SELLER owner, ADMIN)
export const updateOfferStatus = asyncHandler(async (req, res) => {
  const offer = await Offer.findById(req.params.id).populate("posting");

  if (!offer) {
    return res.status(404).json({ success: false, message: "Offer not found" });
  }

  // Only the posting owner or admin can update status
  if (offer.posting.seller.toString() !== req.user.id && req.user.role !== ROLES.ADMIN) {
    return res.status(403).json({ success: false, message: "Not authorized to update this offer" });
  }

  if (offer.status !== "PENDING") {
    return res.status(400).json({ success: false, message: "This offer has already been processed" });
  }

  const { status } = req.body;
  if (!["ACCEPTED", "REJECTED"].includes(status)) {
    return res.status(400).json({ success: false, message: "Status must be ACCEPTED or REJECTED" });
  }

  offer.status = status;
  await offer.save();

  // If ACCEPTED, create an Order automatically and update posting
  if (status === "ACCEPTED") {
    const order = await Order.create({
      posting: offer.posting._id,
      buyer: offer.buyer,
      seller: offer.posting.seller,
      offer_price: offer.offered_price,
      quantity: offer.offered_volume,
      total_amount: offer.offered_price * offer.offered_volume,
      status: "CONFIRMED",
      escrow_status: "PENDING",
      notes: "",
    });

    // Update posting status to SOLD
    await Posting.findByIdAndUpdate(offer.posting._id, { status: "SOLD" });

    // Reject all other pending offers for this posting
    await Offer.updateMany(
      { posting: offer.posting._id, _id: { $ne: offer._id }, status: "PENDING" },
      { status: "REJECTED" }
    );

    // Notify buyer that offer was accepted
    await createNotification({
      recipient: offer.buyer,
      type: "OFFER_ACCEPTED",
      title: "Báo giá được chấp nhận!",
      message: `Báo giá của bạn cho "${offer.posting.title}" đã được chấp nhận. Đơn hàng #${order._id} đã được tạo.`,
      ref_model: "Order",
      ref_id: order._id,
    });

    return res.status(200).json({
      success: true,
      data: offer,
      order,
      message: "Offer accepted and order created successfully",
    });
  }

  // If REJECTED, notify buyer
  await createNotification({
    recipient: offer.buyer,
    type: "OFFER_REJECTED",
    title: "Báo giá không được chấp nhận",
    message: `Báo giá của bạn cho "${offer.posting.title}" đã bị từ chối.`,
    ref_model: "Offer",
    ref_id: offer._id,
  });

  res.status(200).json({ success: true, data: offer });
});

// @desc    Get offer by ID
// @route   GET /api/v1/offers/:id
// @access  Private
export const getOffer = asyncHandler(async (req, res) => {
  const offer = await Offer.findById(req.params.id)
    .populate("posting", "title price_per_unit spec_unit images status seller")
    .populate("buyer", "name email phone profile_company_name");

  if (!offer) {
    return res.status(404).json({ success: false, message: "Offer not found" });
  }

  // Only buyer, posting seller, or admin can view
  const isOwner = offer.buyer._id.toString() === req.user.id;
  const isSeller = offer.posting.seller.toString() === req.user.id;
  const isAdmin = req.user.role === ROLES.ADMIN;

  if (!isOwner && !isSeller && !isAdmin) {
    return res.status(403).json({ success: false, message: "Not authorized to view this offer" });
  }

  res.status(200).json({ success: true, data: offer });
});
