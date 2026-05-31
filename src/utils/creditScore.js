import User from "../models/user.model.js";

/**
 * Update credit score for a user based on transaction events
 * Base score: 100, range: 0-200
 * 
 * Scoring rules:
 * - Order COMPLETED: +5 (reward for successful transaction)
 * - Received positive review (4-5 stars): +3
 * - Received negative review (1-2 stars): -5
 * - Dispute filed against user: -10
 * - Dispute resolved (found guilty): -15
 * - Dispute resolved (found innocent): +5
 */
export const updateCreditScore = async (userId, event) => {
  const scoreMap = {
    ORDER_COMPLETED: 5,
    POSITIVE_REVIEW: 3,
    NEGATIVE_REVIEW: -5,
    DISPUTE_FILED: -10,
    DISPUTE_GUILTY: -15,
    DISPUTE_INNOCENT: 5,
  };

  const delta = scoreMap[event];
  if (delta === undefined) return;

  try {
    const user = await User.findById(userId);
    if (!user) return;

    // Clamp between 0 and 200
    const newScore = Math.max(0, Math.min(200, user.credit_score + delta));
    
    await User.findByIdAndUpdate(userId, { credit_score: newScore });
  } catch (err) {
    console.error("Failed to update credit score:", err.message);
  }
};
