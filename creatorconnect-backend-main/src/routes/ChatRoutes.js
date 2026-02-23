import express from "express";
import {
  createConversation,
  getConversations,
  createMessage,
  getMessages,
} from "../controllers/chatController.js";
import { authMiddleware as protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// conversations
router.post("/conversations", protect, createConversation);
router.get("/conversations", protect, getConversations);

// messages
router.post("/messages", protect, createMessage);
router.get("/messages/:conversationId", protect, getMessages);

export default router;
