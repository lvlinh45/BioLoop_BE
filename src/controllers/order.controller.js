import asyncHandler from "express-async-handler";
import Order from "../models/order.model.js";
import { ROLES } from "../constants/roles.js";
import { getPaginatedResults } from "../utils/pagination.js";
import { createNotification } from "../utils/notification.js";
import { updateCreditScore } from "../utils/creditScore.js";
import { generateContractPDF } from "../services/contract.service.js";
import { sendTransactionEmail, templates } from "../services/email.service.js";

// @desc    Get all orders (role-based)
// @route   GET /api/v1/orders
// @access  Private
export const getOrders = asyncHandler(async (req, res) => {
  const query = {};

  // Role-based filtering
  if (req.user.role === ROLES.BUYER) {
    query.buyer = req.user.id;
  } else if (req.user.role === ROLES.SELLER) {
    query.seller = req.user.id;
  }
  // ADMIN sees all

  // Optional status filter
  if (req.query.status) {
    query.status = req.query.status;
  }

  // Optional escrow status filter
  if (req.query.escrow_status) {
    query.escrow_status = req.query.escrow_status;
  }

  const paginatedResults = await getPaginatedResults(
    Order,
    query,
    req.query,
    [
      { path: "buyer", select: "name email phone profile_company_name" },
      { path: "seller", select: "name email phone profile_company_name" },
      { path: "posting", select: "title price_per_unit spec_unit images category" },
    ]
  );

  res.status(200).json({ success: true, ...paginatedResults });
});

// @desc    Get single order
// @route   GET /api/v1/orders/:id
// @access  Private
export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("buyer", "name email phone profile_company_name profile_address rating_average credit_score")
    .populate("seller", "name email phone profile_company_name profile_address rating_average credit_score")
    .populate({
      path: "posting",
      select: "title price_per_unit spec_unit spec_volume images category description location",
      populate: { path: "category", select: "name slug base_carbon_factor" },
    })
    .lean();

  if (!order) {
    return res.status(404).json({ success: false, message: "Order not found" });
  }

  // Authorization check
  const isBuyer = order.buyer._id.toString() === req.user.id;
  const isSeller = order.seller._id.toString() === req.user.id;
  const isAdmin = req.user.role === ROLES.ADMIN;

  if (!isBuyer && !isSeller && !isAdmin) {
    return res.status(403).json({ success: false, message: "Not authorized to view this order" });
  }

  res.status(200).json({ success: true, data: order });
});

// @desc    Create order (usually auto-created from offer acceptance)
// @route   POST /api/v1/orders
// @access  Private (BUYER, ADMIN)
export const createOrder = asyncHandler(async (req, res) => {
  req.body.buyer = req.user.id;
  
  let order = await Order.create(req.body);
  
  // Populate details for contract generation
  order = await Order.findById(order._id)
    .populate("buyer", "name email phone profile_company_name profile_address")
    .populate("seller", "name email phone profile_company_name profile_address")
    .populate({
      path: "posting",
      populate: { path: "category" }
    });

  // Generate E-Contract PDF
  try {
    const { pdfUrl, hash } = await generateContractPDF(order);
    order.contract_pdf_url = pdfUrl;
    order.contract_hash = hash;
    await order.save();
  } catch (pdfErr) {
    console.error("PDF generation failed:", pdfErr);
  }

  // Notify seller
  const notification = await createNotification({
    recipient: order.seller._id.toString(),
    type: "ORDER_CREATED",
    title: "Đơn hàng mới",
    message: `Đơn hàng #${order._id} đã được tạo.`,
    ref_model: "Order",
    ref_id: order._id,
  });

  // Real-time socket notification
  try {
    const { sendRealtimeNotification } = await import("../config/socket.js");
    sendRealtimeNotification(order.seller._id.toString(), notification);
  } catch (socketErr) {
    console.error("Socket emit failed on creation:", socketErr);
  }

  // Mock Emails
  try {
    await sendTransactionEmail(order.buyer.email, templates.orderCreated(order, order.seller.name).subject, templates.orderCreated(order, order.seller.name).body);
    await sendTransactionEmail(order.seller.email, templates.orderCreated(order, order.buyer.name).subject, templates.orderCreated(order, order.buyer.name).body);
  } catch (emailErr) {
    console.error("Email notify failed on creation:", emailErr);
  }

  res.status(201).json({ success: true, data: order });
});

// @desc    Update order status
// @route   PUT /api/v1/orders/:id/status
// @access  Private (SELLER, BUYER, ADMIN — depends on transition)
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({ success: false, message: "Order not found" });
  }

  const { status } = req.body;
  const isBuyer = order.buyer.toString() === req.user.id;
  const isSeller = order.seller.toString() === req.user.id;
  const isAdmin = req.user.role === ROLES.ADMIN;

  // Define allowed transitions
  const allowedTransitions = {
    CONFIRMED: ["SHIPPING"],
    SHIPPING: ["COMPLETED", "DISPUTED"],
    COMPLETED: [],
    DISPUTED: ["COMPLETED"], // Only admin can resolve
  };

  const allowed = allowedTransitions[order.status];
  if (!allowed || !allowed.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Cannot transition from ${order.status} to ${status}`,
    });
  }

  // Authorization: CONFIRMED → SHIPPING (seller only)
  if (order.status === "CONFIRMED" && status === "SHIPPING" && !isSeller && !isAdmin) {
    return res.status(403).json({ success: false, message: "Only seller can start shipping" });
  }

  // Authorization: SHIPPING → COMPLETED (buyer confirms receipt)
  if (order.status === "SHIPPING" && status === "COMPLETED" && !isBuyer && !isAdmin) {
    return res.status(403).json({ success: false, message: "Only buyer can confirm order completion" });
  }

  // Authorization: SHIPPING → DISPUTED (buyer or seller)
  if (order.status === "SHIPPING" && status === "DISPUTED" && !isBuyer && !isSeller && !isAdmin) {
    return res.status(403).json({ success: false, message: "Not authorized" });
  }

  // Authorization: DISPUTED → COMPLETED (admin only)
  if (order.status === "DISPUTED" && status === "COMPLETED" && !isAdmin) {
    return res.status(403).json({ success: false, message: "Only admin can resolve disputes" });
  }

  order.status = status;

  // Handle escrow status transitions
  if (status === "SHIPPING") {
    order.escrow_status = "HELD";
  } else if (status === "COMPLETED") {
    order.escrow_status = "RELEASED";

    // Update credit scores for both parties
    await updateCreditScore(order.buyer, "ORDER_COMPLETED");
    await updateCreditScore(order.seller, "ORDER_COMPLETED");

    // Increment total_transactions for both
    const User = (await import("../models/user.model.js")).default;
    await User.updateMany(
      { _id: { $in: [order.buyer, order.seller] } },
      { $inc: { total_transactions: 1 } }
    );
  }

  await order.save();

  // Notify the other party
  const notifyRecipient = isSeller ? order.buyer : order.seller;
  const statusMessages = {
    SHIPPING: "Đơn hàng đang được vận chuyển",
    COMPLETED: "Đơn hàng đã hoàn thành",
    DISPUTED: "Đơn hàng đang tranh chấp",
  };

  const notification = await createNotification({
    recipient: notifyRecipient.toString(),
    type: status === "COMPLETED" ? "ORDER_COMPLETED" : "ORDER_STATUS_CHANGED",
    title: statusMessages[status] || "Cập nhật đơn hàng",
    message: `Đơn hàng #${order._id} đã được cập nhật: ${status}`,
    ref_model: "Order",
    ref_id: order._id,
  });

  // Socket notification
  try {
    const { sendRealtimeNotification } = await import("../config/socket.js");
    sendRealtimeNotification(notifyRecipient.toString(), notification);
  } catch (socketErr) {
    console.error("Socket emit failed on status change:", socketErr);
  }

  // Transaction Emails
  if (status === "COMPLETED") {
    try {
      const detailedOrder = await Order.findById(order._id)
        .populate("buyer", "name email")
        .populate("seller", "name email");

      await sendTransactionEmail(detailedOrder.buyer.email, templates.orderCompleted(detailedOrder, detailedOrder.seller.name).subject, templates.orderCompleted(detailedOrder, detailedOrder.seller.name).body);
      await sendTransactionEmail(detailedOrder.seller.email, templates.orderCompleted(detailedOrder, detailedOrder.buyer.name).subject, templates.orderCompleted(detailedOrder, detailedOrder.buyer.name).body);
    } catch (emailErr) {
      console.error("Email failed on complete status:", emailErr);
    }
  }

  res.status(200).json({ success: true, data: order });
});

// @desc    Get order stats for dashboard
// @route   GET /api/v1/orders/stats
// @access  Private (ADMIN)
export const getOrderStats = asyncHandler(async (req, res) => {
  const stats = await Order.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
        totalAmount: { $sum: "$total_amount" },
      },
    },
  ]);

  const totalOrders = await Order.countDocuments();
  const totalRevenue = await Order.aggregate([
    { $match: { status: "COMPLETED" } },
    { $group: { _id: null, total: { $sum: "$total_amount" } } },
  ]);

  res.status(200).json({
    success: true,
    data: {
      byStatus: stats,
      totalOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
    },
  });
});

// @desc    Simulate Escrow VietQR Payment
// @route   PUT /api/v1/orders/:id/simulate-payment
// @access  Private (BUYER, ADMIN)
export const simulatePayment = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("buyer", "name email phone profile_company_name profile_address")
    .populate("seller", "name email phone profile_company_name profile_address")
    .populate("posting");

  if (!order) {
    return res.status(404).json({ success: false, message: "Order not found" });
  }

  const isBuyer = order.buyer._id.toString() === req.user.id;
  const isAdmin = req.user.role === ROLES.ADMIN;

  if (!isBuyer && !isAdmin) {
    return res.status(403).json({ success: false, message: "Not authorized to pay for this order" });
  }

  if (order.escrow_status !== "PENDING") {
    return res.status(400).json({ success: false, message: "Order escrow is not pending payment" });
  }

  order.escrow_status = "HELD";
  order.payment_ref = `TXN-${order._id.slice(-6).toUpperCase()}`;
  await order.save();

  // Create local notification
  const notification = await createNotification({
    recipient: order.seller._id.toString(),
    type: "ORDER_STATUS_CHANGED",
    title: "Đơn hàng đã ký quỹ",
    message: `Đơn hàng #${order._id} đã được khóa ký quỹ bảo đảm thành công.`,
    ref_model: "Order",
    ref_id: order._id,
  });

  // Socket notification
  try {
    const { sendRealtimeNotification } = await import("../config/socket.js");
    sendRealtimeNotification(order.seller._id.toString(), notification);
  } catch (socketErr) {
    console.error("Socket emit failed on pay:", socketErr);
  }

  // Mock Emails
  try {
    await sendTransactionEmail(order.buyer.email, templates.escrowHeld(order, order.buyer.name).subject, templates.escrowHeld(order, order.buyer.name).body);
    await sendTransactionEmail(order.seller.email, templates.escrowHeld(order, order.buyer.name).subject, templates.escrowHeld(order, order.buyer.name).body);
  } catch (emailErr) {
    console.error("Email failed on pay:", emailErr);
  }

  res.status(200).json({ success: true, data: order });
});
