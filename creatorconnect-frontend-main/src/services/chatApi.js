// helper functions for chat-related API calls

const BASE_URL = "http://localhost:3000";

const getAuthHeaders = (token) => {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

export async function fetchConversations(token) {
  const res = await fetch(`${BASE_URL}/chat/conversations`, {
    method: "GET",
    headers: getAuthHeaders(token),
    credentials: "include",
  });
  if (!res.ok) throw new Error((await res.json()).message || "Failed to load conversations");
  return res.json();
}

export async function createConversation(token, receiverId) {
  const res = await fetch(`${BASE_URL}/chat/conversations`, {
    method: "POST",
    headers: getAuthHeaders(token),
    credentials: "include",
    body: JSON.stringify({ receiverId }),
  });
  if (!res.ok) throw new Error((await res.json()).message || "Failed to create conversation");
  return res.json();
}

export async function fetchMessages(token, conversationId) {
  const res = await fetch(`${BASE_URL}/chat/messages/${conversationId}`, {
    headers: getAuthHeaders(token),
    credentials: "include",
  });
  if (!res.ok) throw new Error((await res.json()).message || "Failed to load messages");
  return res.json();
}

export async function sendMessage(token, conversationId, text) {
  const res = await fetch(`${BASE_URL}/chat/messages`, {
    method: "POST",
    headers: getAuthHeaders(token),
    credentials: "include",
    body: JSON.stringify({ conversationId, text }),
  });
  if (!res.ok) throw new Error((await res.json()).message || "Failed to send message");
  return res.json();
}
