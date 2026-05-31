import asyncHandler from "express-async-handler";
import User from "../models/user.model.js";
import Posting from "../models/posting.model.js";
import Order from "../models/order.model.js";
import { getPaginatedResults } from "../utils/pagination.js";
import ErrorResponse from "../utils/errorResponse.js";

export const register = asyncHandler(async (req, res, next) => {
  const { 
    name, 
    email, 
    phone,
    password, 
    role, 
    entity_type, 
    profile_company_name, 
    profile_tax_code,
    profile_address,
    profile_bio,
    main_products,
    monthly_capacity,
    unit
  } = req.body;

  let identity_card_url = "";
  let business_license_url = "";

  // Handle identity card upload (Multer format)
  if (req.files && req.files.identity_card && req.files.identity_card[0]) {
    identity_card_url = `/uploads/${req.files.identity_card[0].filename}`;
  }

  // Handle business license upload (Multer format)
  if (req.files && req.files.business_license && req.files.business_license[0]) {
    business_license_url = `/uploads/${req.files.business_license[0].filename}`;
  }

  // Parse main_products nếu gửi dưới dạng JSON string từ FormData
  let parsedProducts = [];
  if (main_products) {
    try {
      parsedProducts = typeof main_products === "string" ? JSON.parse(main_products) : main_products;
    } catch {
      parsedProducts = Array.isArray(main_products) ? main_products : [main_products];
    }
  }

  const user = await User.create({
    name,
    email,
    phone,
    password,
    role,
    entity_type,
    profile_company_name,
    profile_tax_code,
    profile_address,
    profile_bio,
    main_products: parsedProducts,
    monthly_capacity: monthly_capacity ? Number(monthly_capacity) : 0,
    unit: unit || "ton",
    identity_card_url,
    business_license_url
  });

  sendTokenResponse(user, 200, res);
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Please provide an email and password" });
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    return res.status(401).json({ success: false, message: "Tài khoản không tồn tại" });
  }

  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    return res.status(401).json({ success: false, message: "Mật khẩu không chính xác" });
  }

  sendTokenResponse(user, 200, res);
});

export const getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);

  res.status(200).json({
    success: true,
    data: user,
  });
});

export const updateDetails = asyncHandler(async (req, res, next) => {
  const fieldsToUpdate = {
    name: req.body.name,
    phone: req.body.phone,
    profile_company_name: req.body.profile_company_name,
    profile_tax_code: req.body.profile_tax_code,
    profile_address: req.body.profile_address,
    profile_bio: req.body.profile_bio,
    main_products: req.body.main_products,
    monthly_capacity: req.body.monthly_capacity,
    unit: req.body.unit,
    profile_location: req.body.profile_location,
  };

  Object.keys(fieldsToUpdate).forEach(
    (key) => fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
  );

  const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: user,
  });
});

export const updatePassword = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).select("+password");

  if (!(await user.matchPassword(req.body.currentPassword))) {
    return res.status(401).json({ success: false, message: "Current password is incorrect" });
  }

  user.password = req.body.newPassword;
  await user.save();

  sendTokenResponse(user, 200, res);
});

export const verifyUser = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { is_verified: true },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  res.status(200).json({
    success: true,
    data: user,
  });
});

export const getUsers = asyncHandler(async (req, res, next) => {
  // Search and Filter criteria
  const query = {};

  console.log("Original Query Params:", req.query);

  if (req.query.search && req.query.search.trim() !== "") {
    query.$or = [
      { name: { $regex: req.query.search.trim(), $options: "i" } },
      { email: { $regex: req.query.search.trim(), $options: "i" } },
    ];
  }

  if (req.query.role && req.query.role !== "") {
    query.role = req.query.role;
  }

  if (req.query.is_verified !== undefined && req.query.is_verified !== "") {
    query.is_verified = req.query.is_verified === "true";
  }

  console.log("Final MongoDB Query:", query);

  const paginatedResults = await getPaginatedResults(User, query, req.query);

  res.status(200).json({
    success: true,
    ...paginatedResults,
  });
});

export const getUser = asyncHandler(async (req, res, next) => {
  console.log("Fetching User with ID:", req.params.id);
  
  const user = await User.findById(req.params.id);

  if (!user) {
    console.log("User NOT FOUND in Database for ID:", req.params.id);
    return next(new ErrorResponse(`User not found with id of ${req.params.id}`, 404));
  }

  console.log("User FOUND:", user.name);

  res.status(200).json({
    success: true,
    data: user,
  });
});

export const logout = asyncHandler(async (req, res, next) => {
  res.cookie("token", "none", {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    data: {},
  });
});

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    usersByRole,
    totalPostings,
    activePostings,
    totalOrders,
    ordersByStatus,
    revenueResult,
    recentUsers,
    unverifiedUsers,
  ] = await Promise.all([
    User.countDocuments(),
    User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
    Posting.countDocuments(),
    Posting.countDocuments({ status: "ACTIVE" }),
    Order.countDocuments(),
    Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { status: "COMPLETED" } },
      { $group: { _id: null, total: { $sum: "$total_amount" } } },
    ]),
    User.find().sort("-createdAt").limit(5).select("name email role createdAt is_verified"),
    User.countDocuments({ is_verified: false }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalUsers,
      usersByRole: usersByRole.reduce((acc, r) => { acc[r._id] = r.count; return acc; }, {}),
      totalPostings,
      activePostings,
      totalOrders,
      ordersByStatus: ordersByStatus.reduce((acc, o) => { acc[o._id] = o.count; return acc; }, {}),
      totalRevenue: revenueResult[0]?.total || 0,
      recentUsers,
      unverifiedUsers,
    },
  });
});

const sendTokenResponse = (user, statusCode, res) => {
  const token = user.getSignedJwtToken();

  const options = {
    expires: new Date(
      Date.now() + (process.env.COOKIE_EXPIRE || 7) * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
  };

  if (process.env.NODE_ENV === "production") {
    options.secure = true;
  }

  res.status(statusCode).cookie("token", token, options).json({
    success: true,
    token,
    data: user
  });
};
