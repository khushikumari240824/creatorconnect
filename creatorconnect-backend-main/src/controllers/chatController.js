import {
  createConversationService,
  getUserConversationsService,
  createMessageService,
  getMessagesService,
} from "../services/chatService.js";

export const createConversation = async (req, res) => {
  try {
    const { receiverId } = req.body;
    if (!receiverId) {
      return res.status(400).json({
        success: false,
        message: "receiverId is required",
      });
    }
    const conv = await createConversationService(req.user._id, receiverId);
    res.status(201).json(conv);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getConversations = async (req, res) => {
  try {
    const convos = await getUserConversationsService(req.user._id);
    res.json(convos);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const createMessage = async (req, res) => {
  try {
    const { conversationId, text } = req.body;
    if (!conversationId || !text) {
      return res.status(400).json({
        success: false,
        message: "conversationId and text are required",
      });
    }
    const msg = await createMessageService(conversationId, req.user._id, text);
    res.status(201).json(msg);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    if (!conversationId) {
      return res.status(400).json({
        success: false,
        message: "conversationId is required",
      });
    }
    const msgs = await getMessagesService(conversationId);
    res.json(msgs);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
