// src/pages/StudentDashboard.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import Header from "../components/Header";
import { initSocket } from "../socket"; // Initialize socket

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));
  const [teachers, setTeachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    initSocket(); // Initialize socket on load

    const fetchTeachers = async () => {
      try {
        const res = await API.get("/teachers");
        setTeachers(res.data);
      } catch (err) {
        console.error("Error fetching teachers:", err);
      }
    };
    fetchTeachers();
  }, []);

  const bookSession = async () => {
    if (!selectedTeacher || !date) return alert("Select teacher and date");
    try {
      await API.post("/sessions/book", {
        teacherId: selectedTeacher,
        date,
      });
      alert("Session booked successfully!");
    } catch (err) {
      console.error("Error booking session:", err);
      alert(err.response?.data?.message || "Booking failed");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    navigate("/");
  };

  const openChat = (teacherId) => {
    localStorage.setItem("chatPartnerId", teacherId);
    navigate("/chat");
  };

  return (
    <div>
      <Header />
      <div className="dashboard-container">
        <h2>Welcome, {user?.name}</h2>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>

        <div className="booking-section">
          <h3>Book a Session</h3>
          <select
            value={selectedTeacher}
            onChange={(e) => setSelectedTeacher(e.target.value)}
          >
            <option value="">Select Teacher</option>
            {teachers.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name} ({t.skills.join(", ")})
              </option>
            ))}
          </select>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <button onClick={bookSession}>Book Session</button>
        </div>

        <div className="chat-section">
          <h3>Chat with Teachers</h3>
          {teachers.length === 0 && <p>No teachers available</p>}
          {teachers.map((t) => (
            <div key={t._id} className="teacher-chat">
              <span>{t.name}</span>
              <button onClick={() => openChat(t._id)}>Chat</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
