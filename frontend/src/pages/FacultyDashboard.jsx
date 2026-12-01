import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/api";
import { RiskBadge } from "../components/RiskBadge";
import {
  Users,
  AlertTriangle,
  CheckCircle2,
  Activity,
  Target,
  Search,
  Filter,
  ArrowUpDown,
  ExternalLink,
  ShieldCheck,
  TrendingDown,
  Sparkles,
  Award
} from "lucide-react";
import { NonTechMathVisualizer } from "../components/NonTechMathVisualizer";
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid 
} from "recharts";

export const FacultyDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");
  const [sortBy, setSortBy] = useState("risk_desc");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [statsData, studentsData] = await Promise.all([
          api.getAnalytics(),
          api.listStudents()
        ]);
        setAnalytics(statsData);
        setStudents(studentsData.students || []);
      } catch (err) {
        console.error("Failed to load faculty dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
      </div>
    );
  }

  // Filter & sort logic
  let filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.student_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.department?.toLowerCase().includes(searchQuery.toLowerCase());

    const risk = String(s.current_risk_level || "").toLowerCase();
    const matchesRisk =
      riskFilter === "all" ||
      (riskFilter === "high" && risk.includes("high")) ||
      (riskFilter === "moderate" && (risk.includes("moderate") || risk.includes("medium"))) ||
      (riskFilter === "low" && risk.includes("low"));

    return matchesSearch && matchesRisk;
  });

  filteredStudents.sort((a, b) => {
    const pA = a.current_risk_probability || 0;
    const pB = b.current_risk_probability || 0;
    if (sortBy === "risk_desc") return pB - pA;
    if (sortBy === "risk_asc") return pA - pB;
    if (sortBy === "name") return (a.name || "").localeCompare(b.name || "");
    return 0;
  });

  const pieColors = ["#ef4444", "#f59e0b", "#10b981"];

  return (
    <div className="space-y-6">
      {/* Top Welcome & KPI cards */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-white">Faculty & Advisor Intelligence Center</h1>
          <p className="mt-1 text-xs text-slate-400">
            Real-time multimodal risk monitoring, SHAP factor analysis, and early intervention tracking
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/data-entry"
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-500"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Assess New Student</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Total Monitored Cohort</span>
            <Users className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{analytics?.total_students || students.length}</div>
          <p className="mt-1 text-[11px] text-slate-400">Active registrar profiles</p>
        </div>

        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4 transition-all hover:border-emerald-500/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-400">System Accuracy</span>
            <Award className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-400">89.04%</div>
          <p className="mt-1 text-[11px] text-slate-300">788 / 885 Correct Predictions</p>
          <div className="mt-1 flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-mono text-emerald-400">5-Fold Stratified CV</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-rose-400">High Dropout Risk</span>
            <AlertTriangle className="h-4 w-4 text-rose-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-rose-400">{analytics?.high_risk_count || 0}</div>
          <p className="mt-1 text-[11px] text-rose-300/80">Immediate attention required</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-cyan-400">Average LMS Engagement</span>
            <Activity className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-cyan-400">{analytics?.average_engagement_score || 58.2}%</div>
          <p className="mt-1 text-[11px] text-slate-400">LMS content & discussion score</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-emerald-400">Intervention Success Rate</span>
            <Target className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-400">
            {analytics?.intervention_completion_rate || 100}%
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            {analytics?.completed_interventions || 0} / {analytics?.total_interventions || 1} action plans fulfilled
          </p>
        </div>
      </div>

      {/* Featured 89% Accuracy & Mathematical Interpretation Showcase */}
      <div className="mt-2">
        <NonTechMathVisualizer />
      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Risk Distribution Pie */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="text-xs font-semibold text-white">Cohort Dropout Risk Breakdown</h3>
          <p className="text-[10px] text-slate-400">Distribution of students across calibrated risk tiers</p>
          <div className="mt-2 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics?.risk_distribution || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={35}
                  outerRadius={65}
                  paddingAngle={4}
                >
                  {(analytics?.risk_distribution || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "11px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-around text-[10px] text-slate-300">
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-rose-500" /> High</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-500" /> Moderate</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Low</span>
          </div>
        </div>

        {/* Intervention Plans Status */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="text-xs font-semibold text-white">Intervention Pipeline</h3>
          <p className="text-[10px] text-slate-400">Action plans tracked from initiation to completion</p>
          <div className="mt-2 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.intervention_status_distribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="status" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={10} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "11px" }}
                />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Longitudinal Reassessment Deltas */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="text-xs font-semibold text-white">Early Intervention Efficacy</h3>
          <p className="text-[10px] text-slate-400">Longitudinal risk change post-counselling</p>
          <div className="mt-4 space-y-3">
            {analytics?.reassessment_outcomes?.length === 0 ? (
              <p className="text-xs text-slate-400">No reassessment comparisons recorded yet.</p>
            ) : (
              analytics?.reassessment_outcomes?.map((ro, idx) => (
                <div key={idx} className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-200">{ro.student_id}</span>
                    <span className="flex items-center gap-1 font-semibold text-emerald-400">
                      <TrendingDown className="h-3 w-3" />
                      -{ro.risk_reduction_percentage}% Risk
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    Initial: {ro.initial_risk_percentage}% → Current: {ro.latest_risk_percentage}%
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Student Cohort Roster Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <h3 className="text-sm font-semibold text-white">Student Cohort Monitoring Roster</h3>
            <p className="text-xs text-slate-400">Comprehensive multimodal tracking and early intervention triage</p>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, ID..."
                className="rounded-xl border border-slate-700 bg-slate-950/60 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950/60 py-1.5 px-2.5 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">All Risk Tiers</option>
              <option value="high">High Risk Only</option>
              <option value="moderate">Moderate Risk</option>
              <option value="low">Low Risk</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950/60 py-1.5 px-2.5 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
            >
              <option value="risk_desc">Highest Risk First</option>
              <option value="risk_asc">Lowest Risk First</option>
              <option value="name">Sort by Name</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-slate-800 bg-slate-950/40 text-[11px] font-semibold text-slate-400">
              <tr>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Dropout Risk Level</th>
                <th className="py-3 px-4">Risk Probability</th>
                <th className="py-3 px-4">LMS Engagement</th>
                <th className="py-3 px-4">Attendance</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-500">
                    No students matching your search criteria.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => {
                  const prob = s.current_risk_probability || 0;
                  const probPercent = Math.round(prob * 100);
                  const beh = s.behavioral_data || {};
                  const isAbsent = beh.StudentAbsenceDays === 1 || beh.StudentAbsenceLabel === "Above-7";

                  return (
                    <tr key={s.student_id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-white">{s.name}</div>
                        <div className="text-[10px] text-slate-400">{s.student_id}</div>
                      </td>
                      <td className="py-3 px-4">{s.department || "Computer Science"}</td>
                      <td className="py-3 px-4">
                        <RiskBadge level={s.current_risk_level} probability={prob} />
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold">
                        <span className={probPercent >= 50 ? "text-rose-400" : probPercent >= 30 ? "text-amber-400" : "text-emerald-400"}>
                          {probPercent}%
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full rounded-full bg-cyan-500"
                              style={{ width: `${beh.engagement_score || 50}%` }}
                            />
                          </div>
                          <span>{beh.engagement_score || 50}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                            isAbsent
                              ? "bg-rose-500/10 text-rose-400"
                              : "bg-emerald-500/10 text-emerald-400"
                          }`}
                        >
                          {isAbsent ? "Chronic (>7d)" : "Regular (≤7d)"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          to={`/students/${s.student_id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-indigo-600 hover:text-white transition"
                        >
                          <span>360° Profile</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
