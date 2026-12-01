import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/api";
import { 
  ShieldCheck, 
  User, 
  LogOut, 
  Sparkles, 
  Bell, 
  Database,
  CheckCircle2,
  Award
} from "lucide-react";

export const Navbar = () => {
  const { user, logout, isFaculty, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [seeding, setSeeding] = useState(false);
  const [seedSuccess, setSeedSuccess] = useState(false);

  const handleSeed = async () => {
    try {
      setSeeding(true);
      await api.seedDatabase();
      setSeedSuccess(true);
      setTimeout(() => {
        setSeedSuccess(false);
        window.location.reload();
      }, 1200);
    } catch (err) {
      alert("Error seeding data: " + err.message);
    } finally {
      setSeeding(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-slate-800 bg-slate-900/90 px-6 backdrop-blur-md">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white shadow-lg shadow-indigo-500/25">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-white">StudyGuard AI</span>
              <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-400">
                v2.0
              </span>
              <Link
                to="/model-comparison"
                className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 hover:bg-emerald-500/20 transition"
                title="Verified 89.04% Test Accuracy on 885 Students"
              >
                <Award className="h-3 w-3 text-emerald-400" />
                <span>89% Accuracy</span>
              </Link>
            </div>
            <p className="text-[11px] font-medium text-slate-400">Explainable ML Early Intervention</p>
          </div>
        </Link>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3">
        {(isFaculty || isAdmin) && (
          <button
            onClick={handleSeed}
            disabled={seeding}
            title="Seed demo cohort and predictions into Firestore"
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 hover:text-white"
          >
            {seedSuccess ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Database Seeded</span>
              </>
            ) : (
              <>
                <Database className="h-3.5 w-3.5 text-indigo-400" />
                <span>{seeding ? "Seeding..." : "Seed Demo Cohort"}</span>
              </>
            )}
          </button>
        )}

        {/* User Badge */}
        {user ? (
          <div className="flex items-center gap-3 pl-2">
            <div className="text-right">
              <div className="text-xs font-semibold text-slate-200">{user.name}</div>
              <div className="text-[10px] font-medium text-slate-400">
                <span className={`inline-block rounded px-1.5 py-0.2 ${
                  user.role === "Faculty" ? "bg-purple-500/20 text-purple-300" :
                  user.role === "Admin" ? "bg-amber-500/20 text-amber-300" :
                  "bg-cyan-500/20 text-cyan-300"
                }`}>
                  {user.role} {user.student_id ? `• ${user.student_id}` : ""}
                </span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-800/60 text-slate-400 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-400"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/30 transition hover:bg-indigo-500"
          >
            Sign In
          </Link>
        )}
      </div>
    </header>
  );
};
