import React, { useContext } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import TeacherProfile from "./pages/TeacherProfile";
import Chat from "./pages/Chat";
import "./styles.css";
import { AuthProvider, AuthContext } from "./context/AuthContext";

const AppRoutes = () => {
  const { user } = useContext(AuthContext);

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected routes */}
      <Route
        path="/student-dashboard"
        element={
          user?.role === "student" ? <StudentDashboard /> : <Navigate to="/" />
        }
      />
      <Route
        path="/teacher-dashboard"
        element={
          user?.role === "teacher" ? <TeacherDashboard /> : <Navigate to="/" />
        }
      />
      <Route
        path="/teacher-profile"
        element={
          user?.role === "teacher" ? <TeacherProfile /> : <Navigate to="/" />
        }
      />

      {/* Chat route */}
      <Route path="/chat" element={<Chat user={user} />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
