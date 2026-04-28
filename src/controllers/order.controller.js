import asyncHandler from "express-async-handler";
import Order from "../models/order.model.js";

export const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate("posting")
    .populate("buyer", "name email")
    .populate("seller", "name email");
  res.status(200).json({ success: true, count: orders.length, data: orders });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("posting")
    .populate("buyer", "name email")
    .populate("seller", "name email");
  res.status(200).json({ success: true, data: order });
});

export const createOrder = asyncHandler(async (req, res) => {
  const order = await Order.create(req.body);
  res.status(201).json({ success: true, data: order });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, {
    new: true,
    runValidators: true,
  });
  res.status(200).json({ success: true, data: order });
});
