import mongoose from "mongoose";

const ReviewSchema = new mongoose.Schema(
  {
    order: {
      type: String,
      ref: "Order",
      required: true,
    },
    reviewer: {
      type: String,
      ref: "User",
      required: true,
    },
    reviewee: {
      type: String,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: [true, "Please add a rating between 1 and 5"],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      maxlength: [500, "Comment cannot be more than 500 characters"],
    },
    // Prevent duplicate reviews per order per reviewer
  },
  {
    timestamps: true,
  }
);

// Ensure one review per reviewer per order
ReviewSchema.index({ order: 1, reviewer: 1 }, { unique: true });

// Static method: Calculate average rating for a user
ReviewSchema.statics.calcAverageRating = async function (userId) {
  const result = await this.aggregate([
    { $match: { reviewee: userId } },
    {
      $group: {
        _id: "$reviewee",
        averageRating: { $avg: "$rating" },
        ratingCount: { $count: {} },
      },
    },
  ]);

  try {
    const User = mongoose.model("User");
    if (result.length > 0) {
      await User.findByIdAndUpdate(userId, {
        rating_average: Math.round(result[0].averageRating * 10) / 10,
        rating_count: result[0].ratingCount,
      });
    } else {
      await User.findByIdAndUpdate(userId, {
        rating_average: 0,
        rating_count: 0,
      });
    }
  } catch (err) {
    console.error("Error calculating average rating:", err);
  }
};

// Trigger recalculation after save/remove
ReviewSchema.post("save", async function () {
  await this.constructor.calcAverageRating(this.reviewee);
});

ReviewSchema.post("findOneAndDelete", async function (doc) {
  if (doc) {
    await doc.constructor.calcAverageRating(doc.reviewee);
  }
});

export default mongoose.model("Review", ReviewSchema);
