import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

export const createConversationService = async (senderId, receiverId) => {
  if (!senderId || !receiverId) {
    throw new Error("Sender and receiver ids are required");
  }

  if (senderId === receiverId) {
    throw new Error("Cannot start a conversation with yourself");
  }

  let convo = await Conversation.findOne({
    members: { $all: [senderId, receiverId] },
  });
  if (convo) return convo;

  convo = await Conversation.create({ members: [senderId, receiverId] });
  return convo;
};

export const getUserConversationsService = async (userId) => {
  if (!userId) {
    throw new Error("User id is required");
  }

  const convos = await Conversation.find({ members: userId })
    .populate("members", "name email")
    .sort({ updatedAt: -1 });
  return convos;
};

export const createMessageService = async (conversationId, senderId, text) => {
  if (!conversationId || !senderId || !text) {
    throw new Error("conversationId, senderId and text are required");
  }

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) throw new Error("Conversation not found");
  if (!conversation.members.includes(senderId)) {
    throw new Error("You are not part of this conversation");
  }

  const message = await Message.create({
    conversationId,
    sender: senderId,
    text,
  });

  // bump the conversation's updatedAt so it sorts correctly
  conversation.updatedAt = Date.now();
  await conversation.save();

  return message;
};

export const getMessagesService = async (conversationId) => {
  if (!conversationId) {
    throw new Error("conversationId is required");
  }

  const messages = await Message.find({ conversationId })
    .populate("sender", "name email")
    .sort({ createdAt: 1 });
  return messages;
};
