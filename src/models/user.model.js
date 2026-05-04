import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { generateId } from "../utils/generateId.js";

const UserSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: generateId,
    },
    name: {
      type: String,
      required: [true, "Please add a name"],
    },
    email: {
      type: String,
      required: [true, "Please add an email"],
      unique: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please add a valid email",
      ],
    },
    phone: {
      type: String,
      required: [true, "Please add a phone number"],
      unique: true,
    },
    password: {
      type: String,
      required: [true, "Please add a password"],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ["BUYER", "SELLER", "ADMIN", "LOGISTICS"],
      default: "BUYER",
    },
    is_verified: {
      type: Boolean,
      default: false,
    },
    entity_type: {
      type: String,
      enum: ["INDIVIDUAL", "ENTERPRISE"],
      default: "INDIVIDUAL",
    },
    profile_company_name: String,
    profile_tax_code: {
      type: String,
      unique: true,
      sparse: true,
    },
    profile_address: String,
    profile_bio: String,
    main_products: [String],
    monthly_capacity: {
      type: Number,
      default: 0,
    },
    unit: {
      type: String,
      default: "ton",
    },
    credit_score: {
      type: Number,
      default: 100,
    },
    rating_average: {
      type: Number,
      default: 0,
      min: [0, "Rating must be at least 0"],
      max: [5, "Rating must can not be more than 5"],
    },
    rating_count: {
      type: Number,
      default: 0,
    },
    profile_location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        index: "2dsphere",
      },
    },
    total_transactions: {
      type: Number,
      default: 0,
    },
    identity_card_url: String,
    business_license_url: String,
    resetPasswordToken: String,
    resetPasswordExpire: Date,
  },
  {
    timestamps: true,
  }
);

UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

UserSchema.methods.getSignedJwtToken = function () {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("User", UserSchema);
