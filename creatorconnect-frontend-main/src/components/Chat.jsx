import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import Layout from "./Layout";
import {
  fetchConversations,
  fetchMessages,
  sendMessage,
  createConversation,
} from "../services/chatApi";
import { io } from "socket.io-client";

function Chat() {
  const { token, user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedConv, setSelectedConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newText, setNewText] = useState("");
  const [newConvId, setNewConvId] = useState("");
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    if (token) {
      fetchConversations(token)
        .then(setConversations)
        .catch((err) => console.error(err));
    }
  }, [token]);

  useEffect(() => {
    if (!token || !user) return;

    socketRef.current = io("http://localhost:3000", {
      withCredentials: true,
    });

    socketRef.current.on("connect", () => {
      socketRef.current.emit("join", user.id);
    });

    socketRef.current.on("receive_message", (msg) => {
    
      setMessages((prev) => {
        if (selectedConv && String(selectedConv._id) === String(msg.conversationId)) {
          return [...prev, msg];
        }
        return prev;
      });

      setConversations((prev) => {
        const exists = prev.find((c) => String(c._id) === String(msg.conversationId));
        if (exists) {
          const rest = prev.filter((c) => String(c._id) !== String(msg.conversationId));
          return [exists, ...rest];
        }
        return prev;
      });
    });

    return () => {
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [token, user, selectedConv]);

  useEffect(() => {
    if (selectedConv) {
      fetchMessages(token, selectedConv._id)
        .then(setMessages)
        .catch((err) => console.error(err));
    }
  }, [selectedConv, token]);

  useEffect(() => {
  
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSelect = (conv) => {
    setSelectedConv(conv);
    setNewText("");
  };

  const handleSend = async () => {
    if (!newText.trim() || !selectedConv) return;
    try {
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit("send_message", {
          conversationId: selectedConv._id,
          senderId: user.id,
          text: newText.trim(),
        });
        setNewText("");
      } else {
        const msg = await sendMessage(token, selectedConv._id, newText.trim());
        setMessages((prev) => [...prev, msg]);
        setNewText("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Layout>
      <div className="flex h-[80vh] shadow-md rounded-lg overflow-hidden">
       
        <div className="w-1/3 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
          <h2 className="p-4 font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700">
            Conversations
          </h2>
         
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <input
              type="text"
              placeholder="User ID to message"
              value={newConvId}
              onChange={(e) => setNewConvId(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:outline-none mb-2"
            />
            <button
              onClick={() => {
                if (newConvId.trim()) {
                  createConversation(token, newConvId.trim())
                    .then((c) => {
                      setConversations((prev) => [c, ...prev]);
                      setNewConvId("");
                      setSelectedConv(c);
                    })
                    .catch((e) => console.error(e));
                }
              }}
              className="w-full text-center px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm"
            >
              Start Chat
            </button>
          </div>
          {conversations.map((conv) => {
            const other = conv.members.find((m) => m._id !== user.id);
            return (
              <div
                key={conv._id}
                className={`p-4 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
                  selectedConv?._id === conv._id ? "bg-gray-100 dark:bg-gray-700" : ""
                }`}
                onClick={() => handleSelect(conv)}
              >
                {other?.name || "Unknown"}
              </div>
            );
          })}
        </div>

        <div className="flex-1 flex flex-col bg-white dark:bg-gray-800">
          {selectedConv ? (
            <>
              <div className="flex-1 p-4 overflow-y-auto">
                {messages.map((m) => (
                  <div
                    key={m._id}
                    className={`mb-2 flex ${
                      m.sender === user.id ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`px-3 py-2 rounded-lg max-w-xs wrap-break-word text-sm ${
                        m.sender === user.id
                          ? "bg-blue-500 text-white"
                          : "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white"
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex">
                <input
                  className="flex-1 px-3 py-2 rounded-l-md border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 focus:outline-none"
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Type a message..."
                />
                <button
                  onClick={handleSend}
                  className="px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-r-md"
                >
                  Send
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              Select a conversation to start chatting.
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default Chat;
