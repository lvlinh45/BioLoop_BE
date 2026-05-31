import mongoose from "mongoose";

const NotificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: String,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        "NEW_OFFER",
        "OFFER_ACCEPTED",
        "OFFER_REJECTED",
        "ORDER_CREATED",
        "ORDER_STATUS_CHANGED",
        "ORDER_COMPLETED",
        "NEW_REVIEW",
        "DISPUTE_OPENED",
        "DISPUTE_RESOLVED",
        "USER_VERIFIED",
        "POSTING_EXPIRED",
        "SYSTEM",
      ],
      required: true,
    },
    title: {
      type: String,
      required: [true, "Please add a notification title"],
    },
    message: {
      type: String,
      required: [true, "Please add a notification message"],
    },
    // Reference to the related entity
    ref_model: {
      type: String,
      enum: ["Order", "Offer", "Posting", "Dispute", "Review", "User"],
    },
    ref_id: {
      type: String,
    },
    is_read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for fast querying of unread notifications
NotificationSchema.index({ recipient: 1, is_read: 1, createdAt: -1 });

export default mongoose.model("Notification", NotificationSchema);
