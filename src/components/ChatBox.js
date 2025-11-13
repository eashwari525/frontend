import React, { useState, useEffect } from "react";
import { getSocket } from "../socket";

const ChatBox = ({ messages }) => {
  const [input, setInput] = useState("");
  const [chatMessages, setChatMessages] = useState(messages);

  useEffect(() => setChatMessages(messages), [messages]);

  const sendMessage = () => {
    if (!input) return;

    const socket = getSocket();
    const from = JSON.parse(localStorage.getItem("user"))._id;
    const to = localStorage.getItem("chatPartnerId");

    const message = { text: input, from, to };
    socket.emit("sendMessage", message);
    setChatMessages((prev) => [...prev, { ...message, fromSelf: true }]);
    setInput("");
  };

  return (
    <div className="chatbox-container">
      <div className="messages">
        {chatMessages.map((msg, i) => (
          <div key={i} className={msg.fromSelf || msg.from === JSON.parse(localStorage.getItem("user"))._id ? "message self" : "message"}>
            {msg.text}
          </div>
        ))}
      </div>
      <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a message..." />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
};

export default ChatBox;
