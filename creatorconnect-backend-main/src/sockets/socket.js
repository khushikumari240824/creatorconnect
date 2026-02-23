import Conversation from "../models/Conversation.js";
import { createMessageService } from "../services/chatService.js";

const onlineUsers = new Map(); // userId -> socketId

export const registerSocketHandlers = (io) => {
  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    socket.on("join", (userId) => {
      if (!userId) return;
      onlineUsers.set(String(userId), socket.id);
      socket.userId = String(userId);
      console.log("User joined socket:", userId);
    });

    socket.on("send_message", async (payload) => {
      // payload: { conversationId, senderId, text }
      try {
        const { conversationId, senderId, text } = payload || {};
        if (!conversationId || !senderId || !text) return;

        // persist message using existing service
        const message = await createMessageService(conversationId, senderId, text);

        // fetch conversation to determine recipients
        const convo = await Conversation.findById(conversationId).lean();
        const members = convo?.members || [];

        // emit message to all online members
        for (const member of members) {
          const id = String(member);
          const sid = onlineUsers.get(id);
          if (sid) {
            io.to(sid).emit("receive_message", message);
          }
        }
      } catch (err) {
        console.error("Error handling send_message:", err);
      }
    });

    socket.on("disconnect", () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        console.log("User disconnected socket:", socket.userId);
      }
    });
  });
};

export default registerSocketHandlers;
