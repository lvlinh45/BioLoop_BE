import asyncHandler from "express-async-handler";
import User from "../models/user.model.js";
import { getPaginatedResults } from "../utils/pagination.js";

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
    profile_address
  } = req.body;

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
    return res.status(401).json({ success: false, message: "Invalid credentials" });
  }

  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    return res.status(401).json({ success: false, message: "Invalid credentials" });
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
