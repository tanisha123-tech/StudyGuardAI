import React, { useState, useEffect } from "react";
import { api } from "../api/api";
import {
  BarChart3,
  TrendingDown,
  PieChart as PieIcon,
  Activity,
  Target,
  Users
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from "recharts";

export const AnalyticsPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await api.getAnalytics();
        setAnalytics(data);
      } catch (err) {
        console.error("Failed to fetch analytics:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
      </div>
    );
  }

  const pieColors = ["#ef4444", "#f59e0b", "#10b981"];

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-5">
        <h1 className="text-xl font-bold text-white">Cohort Risk & Behavioral Analytics</h1>
        <p className="mt-1 text-xs text-slate-400">
          DFD 2.9: Empirical aggregate statistics from Firebase Firestore database and multimodal ML predictions
        </p>
      </div>

      {/* Aggregate Metrics Bar */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <span className="text-xs text-slate-400">Total Monitored Students</span>
          <div className="mt-1 text-2xl font-bold text-white">{analytics?.total_students || 0}</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <span className="text-xs text-rose-400">High Risk Students</span>
          <div className="mt-1 text-2xl font-bold text-rose-400">{analytics?.high_risk_count || 0}</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <span className="text-xs text-cyan-400">Cohort Average Engagement</span>
          <div className="mt-1 text-2xl font-bold text-cyan-400">{analytics?.average_engagement_score || 55}%</div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <span className="text-xs text-emerald-400">Active Interventions</span>
          <div className="mt-1 text-2xl font-bold text-emerald-400">{analytics?.total_interventions || 0}</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Risk Distribution Chart */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <PieIcon className="h-4 w-4 text-indigo-400" />
            <h3 className="text-xs font-semibold text-white">Multimodal Dropout Risk Distribution</h3>
          </div>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics?.risk_distribution || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={95}
                  paddingAngle={5}
                >
                  {(analytics?.risk_distribution || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "11px" }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Intervention Pipeline Status */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
            <Target className="h-4 w-4 text-emerald-400" />
            <h3 className="text-xs font-semibold text-white">Intervention Completion Tracking</h3>
          </div>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.intervention_status_distribution || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="status" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", fontSize: "11px" }}
                />
                <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Longitudinal Reassessment Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
          <TrendingDown className="h-4 w-4 text-cyan-400" />
          <h3 className="text-xs font-semibold text-white">Longitudinal Reassessment & Risk Delta</h3>
        </div>
        <p className="mt-2 text-xs text-slate-400">
          Evaluates whether at-risk students demonstrate statistically significant risk reduction after receiving academic mentoring and counselling.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-slate-800 bg-slate-950/40 text-[11px] font-semibold text-slate-400">
              <tr>
                <th className="py-2.5 px-4">Student ID</th>
                <th className="py-2.5 px-4">Initial Risk Score</th>
                <th className="py-2.5 px-4">Latest Reassessment</th>
                <th className="py-2.5 px-4">Risk Reduction Delta</th>
                <th className="py-2.5 px-4">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {analytics?.reassessment_outcomes?.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-6 text-center text-slate-500">
                    No longitudinal student reassessments recorded yet.
                  </td>
                </tr>
              ) : (
                analytics?.reassessment_outcomes?.map((ro, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-semibold text-white">{ro.student_id}</td>
                    <td className="py-3 px-4 font-mono">{ro.initial_risk_percentage}%</td>
                    <td className="py-3 px-4 font-mono">{ro.latest_risk_percentage}%</td>
                    <td className="py-3 px-4 font-mono font-semibold text-emerald-400">
                      -{ro.risk_reduction_percentage}%
                    </td>
                    <td className="py-3 px-4">
                      <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-medium text-emerald-400 border border-emerald-500/20">
                        {ro.outcome}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
