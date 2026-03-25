import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../state/auth";

export function ProtectedRoute({ children, roles }) {
  const { isAuthed, user, loading } = useAuth();
  if (loading) return <div className="container py-5">Loading…</div>;
  if (!isAuthed) return <Navigate to="/login" replace />;
  if (roles && roles.length && !roles.includes(user?.role)) return <Navigate to="/" replace />;
  return children;
}

