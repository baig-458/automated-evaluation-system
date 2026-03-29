import React from "react";
import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) {
    console.warn("🚫 No token found → redirecting to login");
    return <Navigate to="/" replace />;
  }

  try {
    // ✅ decode token & check expiry
    const decoded = jwtDecode(token);
    const now = Date.now() / 1000; // seconds

    if (decoded.exp < now) {
      console.warn("⏰ Token expired → clearing and redirecting");
      localStorage.clear();
      return <Navigate to="/" replace />;
    }
  } catch (err) {
    console.error("❌ Invalid token:", err);
    localStorage.clear();
    return <Navigate to="/" replace />;
  }

  // ✅ check allowed roles
  if (allowedRoles && !allowedRoles.includes(role)) {
    console.warn(`🚫 Role "${role}" not allowed → redirecting`);
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;
