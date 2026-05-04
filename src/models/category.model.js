import mongoose from "mongoose";
import { generateId } from "../utils/generateId.js";

const CategorySchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: generateId,
    },
    name: {
      type: String,
      required: [true, "Please add a category name"],
      unique: true,
      trim: true,
    },
    slug: String,
    base_carbon_factor: {
      type: Number,
      required: [true, "Please add a base carbon factor"],
    },
  },
  {
    timestamps: true,
  }
);

// Create slug from name
CategorySchema.pre("save", function (next) {
  this.slug = this.name.toLowerCase().split(" ").join("-");
  next();
});

export default mongoose.model("Category", CategorySchema);
