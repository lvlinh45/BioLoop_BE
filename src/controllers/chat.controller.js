import asyncHandler from "express-async-handler";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";
import { sendRealtimeMessage } from "../config/socket.js";

// @desc    Get all conversations/inbox for current user
// @route   GET /api/v1/chats/conversations
// @access  Private
export const getConversations = asyncHandler(async (req, res) => {
  const currentUserId = req.user.id;

  // Find all messages involving the current user
  const messages = await Message.find({
    $or: [{ sender: currentUserId }, { recipient: currentUserId }],
  })
    .sort("-createdAt")
    .lean();

  // Group messages by conversationId
  const conversationGroups = {};
  for (const msg of messages) {
    if (!conversationGroups[msg.conversationId]) {
      conversationGroups[msg.conversationId] = msg;
    }
  }

  const latestMessages = Object.values(conversationGroups);

  // For each latest message, populate partner details
  const conversations = await Promise.all(
    latestMessages.map(async (msg) => {
      const partnerId = msg.sender === currentUserId ? msg.recipient : msg.sender;
      const partner = await User.findById(partnerId)
        .select("name email phone profile_company_name role")
        .lean();

      // Count unread messages in this conversation
      const unreadCount = await Message.countDocuments({
        conversationId: msg.conversationId,
        recipient: currentUserId,
        isRead: false,
      });

      return {
        conversationId: msg.conversationId,
        partner,
        lastMessage: msg.message,
        lastMessageSender: msg.sender,
        unreadCount,
        updatedAt: msg.createdAt,
      };
    })
  );

  // Sort conversations by latest activity
  conversations.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  res.status(200).json({ success: true, data: conversations });
});

// @desc    Get message history for a conversation
// @route   GET /api/v1/chats/messages/:conversationId
// @access  Private
export const getMessages = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;
  const currentUserId = req.user.id;

  // Security check: ensure current user belongs to this conversationId
  const parts = conversationId.split("_");
  if (!parts.includes(currentUserId)) {
    return res.status(403).json({ success: false, message: "Not authorized to view this conversation" });
  }

  // Mark all unread incoming messages in this conversation as read
  await Message.updateMany(
    { conversationId, recipient: currentUserId, isRead: false },
    { isRead: true }
  );

  const messages = await Message.find({ conversationId })
    .sort("createdAt")
    .populate("sender", "name")
    .populate("recipient", "name")
    .lean();

  res.status(200).json({ success: true, data: messages });
});

// @desc    Send a B2B chat message
// @route   POST /api/v1/chats
// @access  Private
export const sendMessage = asyncHandler(async (req, res) => {
  const { recipientId, message } = req.body;
  const senderId = req.user.id;

  if (!recipientId || !message) {
    return res.status(400).json({ success: false, message: "Recipient and message body are required" });
  }

  // Create a unique sorted conversationId e.g. "userA_userB"
  const conversationId = [senderId, recipientId].sort().join("_");

  const newMessage = await Message.create({
    sender: senderId,
    recipient: recipientId,
    conversationId,
    message,
  });

  const populatedMessage = await Message.findById(newMessage._id)
    .populate("sender", "name email profile_company_name role")
    .populate("recipient", "name email profile_company_name role")
    .lean();

  // Push message to recipient in real-time
  try {
    sendRealtimeMessage(recipientId, "receive_message", populatedMessage);
    // Also push a real-time message to the conversation room if active
    sendRealtimeMessage(conversationId, "receive_message", populatedMessage);
  } catch (socketErr) {
    console.error("Socket chat push failed:", socketErr);
  }

  res.status(201).json({ success: true, data: populatedMessage });
});
