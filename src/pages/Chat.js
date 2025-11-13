import React, { useState, useEffect } from "react";
import { initSocket } from "../socket";
import API from "../api/api";
import ChatBox from "../components/ChatBox";

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [socketInitialized, setSocketInitialized] = useState(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    const chatPartnerId = localStorage.getItem("chatPartnerId");

    const socket = initSocket(user._id); // initialize with userId
    setSocketInitialized(true);

    // Join room
    socket.emit("joinRoom", { partnerId: chatPartnerId });

    // Fetch previous messages
    const fetchMessages = async () => {
      try {
        const res = await API.get(`/chat/${chatPartnerId}`);
        setMessages(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchMessages();

    // Listen for new messages
    socket.on("receiveMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  if (!socketInitialized) return <p>Loading chat...</p>;

  return <ChatBox messages={messages} />;
};

export default Chat;
