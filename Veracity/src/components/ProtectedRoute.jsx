import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useShop } from "../context/ShopContext";

/**
 * Wraps routes that require authentication.
 * Redirects to /login with a return URL if user is not logged in.
 */
export default function ProtectedRoute({ children }) {
  const { user } = useShop();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return children;
}
