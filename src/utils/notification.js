import Notification from "../models/notification.model.js";

/**
 * Create a notification for a user
 * @param {Object} params
 * @param {string} params.recipient - User ID of the recipient
 * @param {string} params.type - Notification type enum
 * @param {string} params.title - Notification title
 * @param {string} params.message - Notification message
 * @param {string} [params.ref_model] - Related model name
 * @param {string} [params.ref_id] - Related entity ID
 */
export const createNotification = async ({ recipient, type, title, message, ref_model, ref_id }) => {
  try {
    await Notification.create({
      recipient,
      type,
      title,
      message,
      ref_model,
      ref_id,
    });
  } catch (err) {
    // Don't throw — notification failure should not break the main flow
    console.error("Failed to create notification:", err.message);
  }
};
