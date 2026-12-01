import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  Users,
  BrainCircuit,
  History,
  HeartHandshake,
  Target,
  MessageSquareQuote,
  BarChart3,
  FileText,
  UserCheck,
  Workflow,
  Scale,
  Sparkles,
  Calculator,
  CalendarClock
} from "lucide-react";

export const Sidebar = () => {
  const { user, isFaculty, isAdmin, isStudent } = useAuth();

  const studentLinks = [
    { to: "/", label: "My Dashboard", icon: LayoutDashboard },
    { to: user?.student_id ? `/students/${user.student_id}` : "/profile", label: "My 360° Profile", icon: UserCheck },
    { to: "/counselling", label: "Counselling Sessions", icon: HeartHandshake },
    { to: "/interventions", label: "Intervention Goals", icon: Target },
    { to: "/feedback", label: "Faculty Feedback", icon: MessageSquareQuote }
  ];

  const facultyLinks = [
    { to: "/", label: "Faculty Dashboard", icon: LayoutDashboard },
    { to: "/students", label: "Student Roster", icon: Users },
    { to: "/data-entry", label: "Data Entry & Predict", icon: BrainCircuit },
    { to: "/predictions", label: "Prediction History", icon: History },
    { to: "/counselling", label: "Counselling Module", icon: HeartHandshake },
    { to: "/interventions", label: "Intervention Plans", icon: Target },
    { to: "/feedback", label: "Feedback Management", icon: MessageSquareQuote },
    { to: "/analytics", label: "Analytics & Trends", icon: BarChart3 },
    { to: "/reports", label: "System Reports", icon: FileText }
  ];

  const researchLinks = [
    { to: "/pipeline", label: "Process Visualizer", icon: Workflow },
    { to: "/model-comparison", label: "Model Benchmark", icon: Scale },
    { to: "/novelty", label: "Novelty & Contribution", icon: Sparkles },
    { to: "/math-proofs", label: "Math Proofs & Sensitivity", icon: Calculator },
    { to: "/allotment", label: "Priority Allotment Queue", icon: CalendarClock }
  ];

  const links = (isFaculty || isAdmin) ? facultyLinks : studentLinks;

  return (
    <aside className="flex w-64 flex-col border-r border-slate-800 bg-slate-900/60 p-4">
      <div className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {(isFaculty || isAdmin) ? "Faculty Portal" : "Student Portal"}
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-medium transition-all ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25"
                    : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-200"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        {/* Dedicated Research & Defense Review Section */}
        <div className="mt-4 mb-2 border-t border-slate-800/80 pt-3 px-3 text-[10px] font-bold uppercase tracking-wider text-indigo-400">
          Teacher Review Modules
        </div>
        {researchLinks.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-medium transition-all ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25"
                    : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                }`
              }
            >
              <Icon className="h-4 w-4 text-indigo-400" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-3 rounded-2xl border border-slate-800 bg-slate-900/80 p-3 text-center">
        <div className="text-[11px] font-semibold text-slate-300">Level 2 DFD Compliant</div>
        <p className="mt-0.5 text-[10px] text-slate-400">
          Multimodal XGBoost + SHAP Explainability Engine
        </p>
      </div>
    </aside>
  );
};
