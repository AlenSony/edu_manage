import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./Components/dashboard.jsx";
import Login from "./Components/login.jsx";
import Profile from "./Components/profile.jsx";
import Attendance from "./Components/attendance.jsx";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/attendance" element={<Attendance />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
