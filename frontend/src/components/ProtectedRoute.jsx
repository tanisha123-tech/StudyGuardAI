import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-900 text-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
          <p className="text-sm font-medium text-slate-400">Authenticating session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = (user.role || "").toLowerCase();
    const isAllowed = allowedRoles.some((r) => r.toLowerCase() === userRole);
    if (!isAllowed) {
      return (
        <div className="flex h-screen w-full flex-col items-center justify-center bg-slate-900 px-4 text-center">
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-8 max-w-md">
            <h2 className="text-xl font-bold text-rose-400">Access Restricted</h2>
            <p className="mt-2 text-sm text-slate-300">
              Your account role ({user.role}) does not have permission to view this administrative module.
            </p>
            <a
              href="/"
              className="mt-5 inline-block rounded-xl bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700"
            >
              Return to Dashboard
            </a>
          </div>
        </div>
      );
    }
  }

  return children;
};
