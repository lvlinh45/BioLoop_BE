import asyncHandler from "express-async-handler";
import Posting from "../models/posting.model.js";
import { ROLES } from "../constants/roles.js";
import { getPaginatedResults } from "../utils/pagination.js";

// @desc    Get all postings with advanced filters
// @route   GET /api/v1/postings
// @access  Public
export const getPostings = asyncHandler(async (req, res) => {
  const query = {};

  // Filter by category
  if (req.query.category) {
    query.category = req.query.category;
  }

  // Filter by status
  if (req.query.status) {
    query.status = req.query.status;
  }

  // Filter by seller
  if (req.query.seller) {
    query.seller = req.query.seller;
  }

  // Filter by price range
  if (req.query.minPrice || req.query.maxPrice) {
    query.price_per_unit = {};
    if (req.query.minPrice) query.price_per_unit.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) query.price_per_unit.$lte = Number(req.query.maxPrice);
  }

  // Filter by AI status
  if (req.query.ai_status) {
    query.ai_status = req.query.ai_status;
  }

  // Text search (title + description)
  if (req.query.search && req.query.search.trim() !== "") {
    query.$or = [
      { title: { $regex: req.query.search.trim(), $options: "i" } },
      { description: { $regex: req.query.search.trim(), $options: "i" } },
    ];
  }

  // Geolocation filter (within radius in km)
  if (req.query.lat && req.query.lng && req.query.radius) {
    const radiusInRadians = Number(req.query.radius) / 6378.1; // Earth radius in km
    query.location = {
      $geoWithin: {
        $centerSphere: [[Number(req.query.lng), Number(req.query.lat)], radiusInRadians],
      },
    };
  }

  // Sort options
  let sortOption = "-createdAt";
  if (req.query.sort === "price_asc") sortOption = "price_per_unit";
  if (req.query.sort === "price_desc") sortOption = "-price_per_unit";
  if (req.query.sort === "newest") sortOption = "-createdAt";
  if (req.query.sort === "oldest") sortOption = "createdAt";

  // Custom pagination with sort
  const page = parseInt(req.query.page, 10) || 1;
  const limit = Math.min(parseInt(req.query.limit, 10) || 12, 100);
  const skip = (page - 1) * limit;

  const populate = [
    { path: "seller", select: "name email rating_average rating_count profile_company_name credit_score profile_location" },
    { path: "category", select: "name slug" },
  ];

  let dbQuery = Posting.find(query).sort(sortOption).skip(skip).limit(limit);
  for (const pop of populate) {
    dbQuery = dbQuery.populate(pop);
  }

  const [results, total] = await Promise.all([
    dbQuery,
    Posting.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: results,
    total,
    pagination: {
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
});

// @desc    Get single posting
// @route   GET /api/v1/postings/:id
// @access  Public
export const getPosting = asyncHandler(async (req, res) => {
  const posting = await Posting.findById(req.params.id)
    .populate("seller", "name email phone rating_average rating_count credit_score profile_company_name profile_address profile_bio main_products monthly_capacity unit profile_location")
    .populate("category", "name slug base_carbon_factor");

  if (!posting) {
    return res.status(404).json({ success: false, message: "Posting not found" });
  }
  res.status(200).json({ success: true, data: posting });
});

// @desc    Create new posting (with image upload)
// @route   POST /api/v1/postings
// @access  Private (SELLER, ADMIN)
export const createPosting = asyncHandler(async (req, res) => {
  req.body.seller = req.user.id;

  // Handle image uploads
  if (req.files && req.files.length > 0) {
    req.body.images = req.files.map((file) => `/uploads/${file.filename}`);
  }

  // Parse location if provided as JSON string
  if (typeof req.body.location === "string") {
    try {
      req.body.location = JSON.parse(req.body.location);
    } catch (e) {
      // ignore parse error, let validation handle it
    }
  }

  const posting = await Posting.create(req.body);
  
  const populatedPosting = await Posting.findById(posting._id)
    .populate("seller", "name email")
    .populate("category", "name slug");

  res.status(201).json({ success: true, data: populatedPosting });
});

// @desc    Update posting
// @route   PUT /api/v1/postings/:id
// @access  Private (SELLER owner, ADMIN)
export const updatePosting = asyncHandler(async (req, res) => {
  let posting = await Posting.findById(req.params.id);

  if (!posting) {
    return res.status(404).json({ success: false, message: "Posting not found" });
  }

  if (posting.seller.toString() !== req.user.id && req.user.role !== ROLES.ADMIN) {
    return res.status(401).json({ success: false, message: "Not authorized to update this posting" });
  }

  // Handle new image uploads — append to existing
  if (req.files && req.files.length > 0) {
    const newImages = req.files.map((file) => `/uploads/${file.filename}`);
    req.body.images = [...(posting.images || []), ...newImages];
  }

  // Parse location if provided as JSON string
  if (typeof req.body.location === "string") {
    try {
      req.body.location = JSON.parse(req.body.location);
    } catch (e) {
      // ignore
    }
  }

  posting = await Posting.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate("seller", "name email").populate("category", "name slug");

  res.status(200).json({ success: true, data: posting });
});

// @desc    Delete posting
// @route   DELETE /api/v1/postings/:id
// @access  Private (SELLER owner, ADMIN)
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

// @desc    Get postings by current seller
// @route   GET /api/v1/postings/my
// @access  Private (SELLER)
export const getMyPostings = asyncHandler(async (req, res) => {
  const query = { seller: req.user.id };

  if (req.query.status) {
    query.status = req.query.status;
  }

  const paginatedResults = await getPaginatedResults(
    Posting,
    query,
    req.query,
    [{ path: "category", select: "name slug" }]
  );

  res.status(200).json({ success: true, ...paginatedResults });
});
