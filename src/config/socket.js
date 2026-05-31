
import { Server } from "socket.io";

let io;

export const setupSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST", "PUT", "DELETE"],
      credentials: true,
    },
  });

  console.log("🔌 Socket.io Server initialized");

  io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId;
    
    if (userId) {
      socket.join(userId);
      console.log(`👤 User connected: ${userId} joined room ${userId}`);
    }

    socket.on("join_conversation", (conversationId) => {
      socket.join(conversationId);
      console.log(`💬 Socket joined conversation: ${conversationId}`);
    });

    socket.on("leave_conversation", (conversationId) => {
      socket.leave(conversationId);
      console.log(`💬 Socket left conversation: ${conversationId}`);
    });

    socket.on("disconnect", () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

// Push real-time chat messages to users
export const sendRealtimeMessage = (recipientId, eventName, messageData) => {
  if (io) {
    io.to(recipientId).emit(eventName, messageData);
  }
};

// Push real-time system notifications (order changes, new offers)
export const sendRealtimeNotification = (recipientId, notificationData) => {
  if (io) {
    io.to(recipientId).emit("new_notification", notificationData);
  }
};
