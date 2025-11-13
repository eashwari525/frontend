import React, { useState, useContext, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import API from "../api/api";
import Header from "../components/Header";
import "./TeacherProfile.css";

const TeacherProfile = () => {
  const { user, setUser } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    bio: "",
    skills: "",
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        bio: user.bio || "",
        skills: user.skills ? user.skills.join(", ") : "",
      });
    }
  }, [user]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put("/auth/profile", formData, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      setUser(res.data);
      localStorage.setItem("user", JSON.stringify(res.data));
      setMessage("Profile updated successfully!");
    } catch (err) {
      console.error(err);
      setMessage("Failed to update profile.");
    }
  };

  return (
    <div>
      <Header />
      <div className="profile-container">
        <h2>My Profile</h2>
        {message && <p className="message">{message}</p>}
        <form className="profile-form" onSubmit={handleSubmit}>
          <label>Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <label>Email</label>
          <input type="email" name="email" value={formData.email} disabled />

          <label>Bio</label>
          <textarea name="bio" value={formData.bio} onChange={handleChange} />

          <label>Skills (comma separated)</label>
          <input
            type="text"
            name="skills"
            value={formData.skills}
            onChange={handleChange}
          />

          <button type="submit" className="btn save-btn">
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
};

export default TeacherProfile;
