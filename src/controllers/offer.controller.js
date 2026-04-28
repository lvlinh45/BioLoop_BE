import asyncHandler from "express-async-handler";
import Offer from "../models/offer.model.js";

export const getOffers = asyncHandler(async (req, res) => {
  const offers = await Offer.find().populate("posting").populate("buyer", "name email");
  res.status(200).json({ success: true, count: offers.length, data: offers });
});

export const createOffer = asyncHandler(async (req, res) => {
  req.body.buyer = req.user.id;
  const offer = await Offer.create(req.body);
  res.status(201).json({ success: true, data: offer });
});

export const updateOfferStatus = asyncHandler(async (req, res) => {
  const offer = await Offer.findByIdAndUpdate(req.params.id, { status: req.body.status }, {
    new: true,
    runValidators: true,
  });
  res.status(200).json({ success: true, data: offer });
});
