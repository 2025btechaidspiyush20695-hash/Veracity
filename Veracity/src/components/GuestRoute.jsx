import React from "react";
import { Navigate } from "react-router-dom";
import { useShop } from "../context/ShopContext";

/**
 * Wraps routes that shouldn't be accessible when logged in (like Login/Register).
 * Redirects to /account if user is already authenticated.
 */
export default function GuestRoute({ children }) {
  const { user } = useShop();

  if (user) {
    return <Navigate to="/account" replace />;
  }

  return children;
}
