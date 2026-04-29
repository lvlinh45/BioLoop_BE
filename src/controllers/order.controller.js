import asyncHandler from "express-async-handler";
import Order from "../models/order.model.js";
import { ROLES } from "../constants/roles.js";

export const getOrders = asyncHandler(async (req, res) => {
  let query;

  if (req.user.role === ROLES.ADMIN) {
    query = Order.find();
  } else {
    query = Order.find({ $or: [{ buyer: req.user.id }, { seller: req.user.id }] });
  }

  const orders = await query
    .populate("buyer", "name email")
    .populate("seller", "name email")
    .populate("posting", "title price")
    .lean();

  res.status(200).json({ success: true, count: orders.length, data: orders });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("buyer", "name email")
    .populate("seller", "name email")
    .populate("posting", "title price")
    .lean();

  if (!order) {
    return res.status(404).json({ success: false, message: "Order not found" });
  }

  if (
    (order.buyer.toString() !== req.user.id && order.seller.toString() !== req.user.id) &&
    req.user.role !== ROLES.ADMIN
  ) {
    return res.status(401).json({ success: false, message: "Not authorized to view this order" });
  }

  res.status(200).json({ success: true, data: order });
});

export const createOrder = asyncHandler(async (req, res) => {
  req.body.buyer = req.user.id;
  const order = await Order.create(req.body);
  res.status(201).json({ success: true, data: order });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({ success: false, message: "Order not found" });
  }

  if (order.seller.toString() !== req.user.id && req.user.role !== ROLES.ADMIN) {
    return res.status(401).json({ success: false, message: "Not authorized to update this order" });
  }

  const updatedOrder = await Order.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );

  res.status(200).json({ success: true, data: updatedOrder });
});
