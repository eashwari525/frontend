// src/pages/TeacherDashboard.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";
import Header from "../components/Header";
import { initSocket } from "../socket"; // Initialize socket
import "./Dashboard.css";

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));
  const [sessions, setSessions] = useState([]);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name,
    email: user?.email,
    bio: user?.bio || "",
    skills: user?.skills?.join(", ") || "",
  });
  const [chatStudents, setChatStudents] = useState([]);

  useEffect(() => {
    initSocket(); // Initialize socket

    const fetchSessions = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await API.get("/sessions/teacher", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSessions(res.data);

        // Extract unique students for chat inbox
        const studentsMap = {};
        res.data.forEach((s) => {
          if (!studentsMap[s.student._id]) {
            studentsMap[s.student._id] = s.student;
          }
        });
        setChatStudents(Object.values(studentsMap));
      } catch (err) {
        console.error("Error fetching sessions:", err);
      }
    };
    fetchSessions();
  }, []);

  const handleStatusUpdate = async (sessionId, status) => {
    try {
      const token = localStorage.getItem("token");
      await API.put(
        `/sessions/status/${sessionId}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSessions((prev) =>
        prev.map((s) => (s._id === sessionId ? { ...s, status } : s))
      );
    } catch (err) {
      console.error("Error updating session:", err);
      alert(err.response?.data?.message || "Update failed");
    }
  };

  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const saveProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await API.put(
        "/auth/update-profile",
        {
          ...profileData,
          skills: profileData.skills.split(",").map((s) => s.trim()),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUser(res.data.user);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setEditingProfile(false);
      alert("Profile updated successfully!");
    } catch (err) {
      console.error("Error updating profile:", err);
      alert(err.response?.data?.message || "Profile update failed");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    navigate("/");
  };

  const openChat = (studentId) => {
    localStorage.setItem("chatPartnerId", studentId);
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

        {/* Profile Section */}
        <div className="profile-section">
          <h3>Profile</h3>
          {editingProfile ? (
            <>
              <input
                type="text"
                name="name"
                value={profileData.name}
                onChange={handleProfileChange}
                placeholder="Name"
              />
              <input
                type="email"
                name="email"
                value={profileData.email}
                onChange={handleProfileChange}
                placeholder="Email"
              />
              <input
                type="text"
                name="skills"
                value={profileData.skills}
                onChange={handleProfileChange}
                placeholder="Skills (comma separated)"
              />
              <textarea
                name="bio"
                value={profileData.bio}
                onChange={handleProfileChange}
                placeholder="Bio"
              />
              <button onClick={saveProfile}>Save Profile</button>
              <button onClick={() => setEditingProfile(false)}>Cancel</button>
            </>
          ) : (
            <>
              <p><b>Name:</b> {user?.name}</p>
              <p><b>Email:</b> {user?.email}</p>
              <p><b>Skills:</b> {user?.skills?.join(", ")}</p>
              <p><b>Bio:</b> {user?.bio}</p>
              <button onClick={() => setEditingProfile(true)}>Edit Profile</button>
            </>
          )}
        </div>

        {/* Sessions Section */}
        <div className="sessions-section">
          <h3>Session Requests</h3>
          {sessions.length === 0 ? (
            <p>No session requests yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Email</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s._id}>
                    <td>{s.student.name}</td>
                    <td>{s.student.email}</td>
                    <td>{new Date(s.date).toLocaleString()}</td>
                    <td>{s.status}</td>
                    <td>
                      {s.status === "pending" && (
                        <>
                          <button
                            onClick={() => handleStatusUpdate(s._id, "accepted")}
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(s._id, "rejected")}
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button onClick={() => openChat(s.student._id)}>Chat</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Chat Inbox Section */}
        <div className="chat-inbox-section">
          <h3>Chat Inbox</h3>
          {chatStudents.length === 0 ? (
            <p>No chats yet.</p>
          ) : (
            <ul>
              {chatStudents.map((student) => (
                <li key={student._id}>
                  {student.name}{" "}
                  <button onClick={() => openChat(student._id)}>Open Chat</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
