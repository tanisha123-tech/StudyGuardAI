import React from "react";
import { Activity, Radio, BookOpen, MessageSquare, CalendarX } from "lucide-react";

export const BehavioralRadar = ({ behaviorData }) => {
  if (!behaviorData) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 text-center text-xs text-slate-400">
        No behavioral telemetry logs found.
      </div>
    );
  }

  const {
    engagement_score = 50,
    behavior_risk_score = 50,
    behavior_risk_level = "Moderate",
    engagement_level = "Medium",
    breakdown = [],
    StudentAbsenceLabel = "Under-7"
  } = behaviorData;

  const isAbsenteeism = StudentAbsenceLabel === "Above-7" || behaviorData.StudentAbsenceDays === 1;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400">
            <Activity className="h-3.5 w-3.5" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-white">LMS Telemetry & Behavioral Analytics</h3>
            <p className="text-[11px] text-slate-400">Online activity, classroom queries, and attendance tracking</p>
          </div>
        </div>

        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
            isAbsenteeism
              ? "bg-rose-500/10 text-rose-400 border-rose-500/30"
              : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
          }`}
        >
          {isAbsenteeism ? "Chronic Absenteeism (>7 days)" : "Regular Attendance (≤7 days)"}
        </span>
      </div>

      {/* Primary KPI Meters */}
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Composite Engagement</span>
            <span className="font-semibold text-cyan-400">{engagement_score}% ({engagement_level})</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-700"
              style={{ width: `${engagement_score}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-slate-400">
            <span>Low (0-35)</span>
            <span>Medium (35-65)</span>
            <span>High (65+)</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Behavioral Inactivity Risk</span>
            <span
              className={`font-semibold ${
                behavior_risk_score >= 60 ? "text-rose-400" : behavior_risk_score >= 35 ? "text-amber-400" : "text-emerald-400"
              }`}
            >
              {behavior_risk_score}% ({behavior_risk_level})
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                behavior_risk_score >= 60
                  ? "bg-rose-500"
                  : behavior_risk_score >= 35
                  ? "bg-amber-500"
                  : "bg-emerald-500"
              }`}
              style={{ width: `${behavior_risk_score}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-slate-400">
            <span>Low Risk</span>
            <span>Moderate Risk</span>
            <span>High Inactivity Risk</span>
          </div>
        </div>
      </div>

      {/* Breakdown Rows */}
      <div className="mt-4 space-y-2.5">
        {breakdown.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between rounded-lg bg-slate-950/20 px-3 py-2 text-xs">
            <span className="text-slate-300">{item.metric}</span>
            <div className="flex items-center gap-3">
              <span className="font-mono text-slate-200">{item.value}</span>
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                  item.status === "Good" || item.status === "Regular Attendance"
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "bg-amber-500/10 text-amber-400"
                }`}
              >
                {item.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
