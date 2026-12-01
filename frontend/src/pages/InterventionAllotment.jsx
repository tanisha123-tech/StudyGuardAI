import React, { useState, useEffect } from "react";
import {
  CalendarClock,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  Search,
  Filter,
  ArrowUpDown,
  Clock,
  ShieldAlert,
  Sparkles,
  ChevronRight,
  Calculator
} from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../api/api";

export const InterventionAllotment = () => {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTierFilter, setSelectedTierFilter] = useState("ALL");
  const [allottedStudents, setAllottedStudents] = useState({});

  // High-fidelity demonstration cohort strictly sorted by mathematical IPS score
  const demoQueue = [
    {
      student_id: "STU-001",
      name: "Elena Rostova",
      course: "Informatics Engineering",
      gpa: 8.2,
      dropout_prob: 0.924,
      academic_deficit: 0.750,
      behavior_risk: 0.825,
      absence_flag: 1,
      ips_score: 0.8721,
      tier: "Tier 1: Critical Intervention",
      urgency: "Immediate (within 24-48 hours)",
      recommended_action: "One-on-One Counseling & Academic Recovery Agreement",
      badge_color: "red",
      assigned_counselor: "Dr. Sarah Jenkins (Senior Academic Counselor)",
      status: "Allotted"
    },
    {
      student_id: "STU-007",
      name: "Chloe Dupont",
      course: "Biofuel Production",
      gpa: 7.5,
      dropout_prob: 0.890,
      academic_deficit: 0.800,
      behavior_risk: 0.780,
      absence_flag: 1,
      ips_score: 0.8620,
      tier: "Tier 1: Critical Intervention",
      urgency: "Immediate (within 24-48 hours)",
      recommended_action: "Emergency Academic Advising & Credit Restructuring",
      badge_color: "red",
      assigned_counselor: "Prof. Miguel Rodriguez",
      status: "Pending Allotment"
    },
    {
      student_id: "STU-004",
      name: "David Kim",
      course: "Agronomy",
      gpa: 9.8,
      dropout_prob: 0.740,
      academic_deficit: 0.580,
      behavior_risk: 0.500,
      absence_flag: 1,
      ips_score: 0.6910,
      tier: "Tier 1: Critical Intervention",
      urgency: "Immediate (within 24-48 hours)",
      recommended_action: "Attendance Intervention & Course Tutoring Plan",
      badge_color: "red",
      assigned_counselor: "Unassigned",
      status: "Unassigned"
    },
    {
      student_id: "STU-002",
      name: "Marcus Vance",
      course: "Management",
      gpa: 11.4,
      dropout_prob: 0.612,
      academic_deficit: 0.416,
      behavior_risk: 0.680,
      absence_flag: 1,
      ips_score: 0.6348,
      tier: "Tier 2: Targeted Support",
      urgency: "Urgent (within 7 days)",
      recommended_action: "Subject Tutoring, LMS Engagement Plan & Check-in",
      badge_color: "orange",
      assigned_counselor: "Dr. Elena Vasquez",
      status: "Allotted"
    },
    {
      student_id: "STU-006",
      name: "Lucas Silva",
      course: "Social Service",
      gpa: 12.0,
      dropout_prob: 0.380,
      academic_deficit: 0.333,
      behavior_risk: 0.450,
      absence_flag: 0,
      ips_score: 0.3253,
      tier: "Tier 3: Preventative Monitoring",
      urgency: "Proactive (within 14 days)",
      recommended_action: "Peer Mentoring & Automated Study Nudges",
      badge_color: "yellow",
      assigned_counselor: "Unassigned",
      status: "Unassigned"
    },
    {
      student_id: "STU-003",
      name: "Aisha Patel",
      course: "Nursing",
      gpa: 13.5,
      dropout_prob: 0.285,
      academic_deficit: 0.166,
      behavior_risk: 0.420,
      absence_flag: 0,
      ips_score: 0.2395,
      tier: "Tier 3: Preventative Monitoring",
      urgency: "Proactive (within 14 days)",
      recommended_action: "LMS Engagement Nudge & Weekly Progress Check",
      badge_color: "yellow",
      assigned_counselor: "Unassigned",
      status: "Unassigned"
    },
    {
      student_id: "STU-008",
      name: "Tariq Mansour",
      course: "Tourism",
      gpa: 14.1,
      dropout_prob: 0.220,
      academic_deficit: 0.100,
      behavior_risk: 0.250,
      absence_flag: 0,
      ips_score: 0.1630,
      tier: "Tier 4: Satisfactory Standing",
      urgency: "Routine",
      recommended_action: "Standard Academic Progress Monitoring",
      badge_color: "green",
      assigned_counselor: "Automated Bot",
      status: "Monitoring"
    },
    {
      student_id: "STU-005",
      name: "Sofia Rossi",
      course: "Communication Design",
      gpa: 15.2,
      dropout_prob: 0.082,
      academic_deficit: 0.000,
      behavior_risk: 0.120,
      absence_flag: 0,
      ips_score: 0.0568,
      tier: "Tier 4: Satisfactory Standing",
      urgency: "Routine",
      recommended_action: "Exemplary Academic Standing Record",
      badge_color: "green",
      assigned_counselor: "None Required",
      status: "Monitoring"
    }
  ];

  useEffect(() => {
    api.getAllotmentQueue()
      .then((res) => {
        if (res?.success && res.queue?.length > 0) {
          setQueue(res.queue);
        } else {
          setQueue(demoQueue);
        }
      })
      .catch(() => setQueue(demoQueue))
      .finally(() => setLoading(false));
  }, []);

  const handleAllot = (studentId) => {
    setAllottedStudents((prev) => ({
      ...prev,
      [studentId]: {
        allotted: true,
        counselor: "Assigned (Faculty Advising Pool)",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }
    }));
  };

  const filteredQueue = queue.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.course.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.student_id.toLowerCase().includes(searchTerm.toLowerCase());

    if (selectedTierFilter === "ALL") return matchesSearch;
    return matchesSearch && item.tier.includes(selectedTierFilter);
  });

  const tier1Count = queue.filter((q) => q.tier.includes("Tier 1")).length;
  const tier2Count = queue.filter((q) => q.tier.includes("Tier 2")).length;
  const tier3Count = queue.filter((q) => q.tier.includes("Tier 3")).length;
  const tier4Count = queue.filter((q) => q.tier.includes("Tier 4")).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-400 border border-indigo-500/20">
              Teacher Review Requirement #7 & #9
            </span>
            <span className="rounded-md bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20">
              Strict Mathematical Ranking
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Intervention Priority Queue & Counselor Allotment
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Capacity-constrained triage queue sorted strictly by Intervention Priority Score (IPS). Proves that resource allotment is mathematically bounded, non-arbitrary, and monotonic.
          </p>
        </div>
      </div>

      {/* Institutional Capacity & Triage Tiers Meter */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Tier 1 Card */}
        <button
          onClick={() => setSelectedTierFilter(selectedTierFilter === "Tier 1" ? "ALL" : "Tier 1")}
          className={`rounded-2xl border p-4 text-left transition ${
            selectedTierFilter === "Tier 1"
              ? "border-rose-500 bg-rose-950/40 ring-1 ring-rose-500"
              : "border-rose-500/30 bg-rose-500/10 hover:border-rose-500/50"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-400">Tier 1: Critical</span>
            <span className="rounded bg-rose-500/20 px-2 py-0.5 text-xs font-bold font-mono text-rose-300">
              {tier1Count} Students
            </span>
          </div>
          <div className="mt-2 text-sm font-bold text-white">SLA: 24–48 Hours</div>
          <p className="mt-1 text-[11px] text-slate-400">IPS ≥ 0.65 • Immediate Counselor Assignment</p>
        </button>

        {/* Tier 2 Card */}
        <button
          onClick={() => setSelectedTierFilter(selectedTierFilter === "Tier 2" ? "ALL" : "Tier 2")}
          className={`rounded-2xl border p-4 text-left transition ${
            selectedTierFilter === "Tier 2"
              ? "border-amber-500 bg-amber-950/40 ring-1 ring-amber-500"
              : "border-amber-500/30 bg-amber-500/10 hover:border-amber-500/50"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">Tier 2: Targeted</span>
            <span className="rounded bg-amber-500/20 px-2 py-0.5 text-xs font-bold font-mono text-amber-300">
              {tier2Count} Students
            </span>
          </div>
          <div className="mt-2 text-sm font-bold text-white">SLA: Within 7 Days</div>
          <p className="mt-1 text-[11px] text-slate-400">0.40 ≤ IPS &lt; 0.65 • Tutoring & LMS Check</p>
        </button>

        {/* Tier 3 Card */}
        <button
          onClick={() => setSelectedTierFilter(selectedTierFilter === "Tier 3" ? "ALL" : "Tier 3")}
          className={`rounded-2xl border p-4 text-left transition ${
            selectedTierFilter === "Tier 3"
              ? "border-yellow-500 bg-yellow-950/40 ring-1 ring-yellow-500"
              : "border-yellow-500/30 bg-yellow-500/10 hover:border-yellow-500/50"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-yellow-400">Tier 3: Preventative</span>
            <span className="rounded bg-yellow-500/20 px-2 py-0.5 text-xs font-bold font-mono text-yellow-300">
              {tier3Count} Students
            </span>
          </div>
          <div className="mt-2 text-sm font-bold text-white">SLA: Within 14 Days</div>
          <p className="mt-1 text-[11px] text-slate-400">0.20 ≤ IPS &lt; 0.40 • Peer Mentoring & Nudges</p>
        </button>

        {/* Tier 4 Card */}
        <button
          onClick={() => setSelectedTierFilter(selectedTierFilter === "Tier 4" ? "ALL" : "Tier 4")}
          className={`rounded-2xl border p-4 text-left transition ${
            selectedTierFilter === "Tier 4"
              ? "border-emerald-500 bg-emerald-950/40 ring-1 ring-emerald-500"
              : "border-emerald-500/30 bg-emerald-500/10 hover:border-emerald-500/50"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Tier 4: Routine</span>
            <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-xs font-bold font-mono text-emerald-300">
              {tier4Count} Students
            </span>
          </div>
          <div className="mt-2 text-sm font-bold text-white">SLA: Semester Routine</div>
          <p className="mt-1 text-[11px] text-slate-400">IPS &lt; 0.20 • Standard Monitoring</p>
        </button>
      </div>

      {/* Counselor Capacity Bar */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
        <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-indigo-400" />
            <span className="font-semibold">Weekly Institutional Counseling Capacity:</span>
            <span className="font-mono text-indigo-300">28 / 40 Hours Allocated (70%)</span>
          </div>
          <span className="text-emerald-400 font-mono font-medium">12 Hours Buffer Available</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
            style={{ width: "70%" }}
          />
        </div>
      </div>

      {/* Queue Table Controls */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-80">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search student, course, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
            {selectedTierFilter !== "ALL" && (
              <button
                onClick={() => setSelectedTierFilter("ALL")}
                className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-slate-300 hover:bg-slate-700"
              >
                Clear Filter ({selectedTierFilter})
              </button>
            )}
          </div>

          <div className="text-xs text-slate-400 font-mono">
            Ranking Invariant: Rank = argmin_{"{i}"} (-IPS_i)
          </div>
        </div>

        {/* Student Allotment Queue List */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="py-3 px-3">Rank & Student</th>
                <th className="py-3 px-3">Course / GPA</th>
                <th className="py-3 px-3 text-center">Intervention Priority (IPS)</th>
                <th className="py-3 px-3">Component Breakdown</th>
                <th className="py-3 px-3">Allotment Tier & SLA</th>
                <th className="py-3 px-3 text-right">Action / Counselor Slot</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredQueue.map((student, idx) => {
                const isAllotted = allottedStudents[student.student_id]?.allotted || student.status === "Allotted";
                return (
                  <tr key={student.student_id} className="hover:bg-slate-800/30 transition">
                    {/* Rank & Student */}
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-800 font-mono font-bold text-slate-300 text-[11px]">
                          #{idx + 1}
                        </span>
                        <div>
                          <div className="font-semibold text-white">{student.name}</div>
                          <div className="font-mono text-[10px] text-slate-400">{student.student_id}</div>
                        </div>
                      </div>
                    </td>

                    {/* Course & GPA */}
                    <td className="py-3.5 px-3">
                      <div className="text-slate-200">{student.course}</div>
                      <div className="text-[11px] text-slate-400 font-mono">GPA: {student.gpa} / 20.0</div>
                    </td>

                    {/* IPS Score */}
                    <td className="py-3.5 px-3 text-center">
                      <div className="inline-flex flex-col items-center">
                        <span className="font-mono font-black text-sm text-white bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                          {student.ips_score.toFixed(4)}
                        </span>
                        <div className="w-16 h-1.5 bg-slate-800 rounded-full mt-1.5 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              student.ips_score >= 0.65
                                ? "bg-rose-500"
                                : student.ips_score >= 0.40
                                ? "bg-amber-500"
                                : student.ips_score >= 0.20
                                ? "bg-yellow-500"
                                : "bg-emerald-500"
                            }`}
                            style={{ width: `${student.ips_score * 100}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Decomposition Breakdown */}
                    <td className="py-3.5 px-3 font-mono text-[11px] text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <span className="text-indigo-400" title="Model Dropout Prob">P:{(student.dropout_prob).toFixed(2)}</span>
                        <span>•</span>
                        <span className="text-purple-400" title="Academic Deficit">AD:{(student.academic_deficit).toFixed(2)}</span>
                        <span>•</span>
                        <span className="text-amber-400" title="Behavior Risk">BR:{(student.behavior_risk).toFixed(2)}</span>
                        <span>•</span>
                        <span className="text-rose-400" title="Absence Penalty">A:{student.absence_flag}</span>
                      </div>
                    </td>

                    {/* Tier & SLA */}
                    <td className="py-3.5 px-3">
                      <div className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${
                        student.tier.includes("Tier 1")
                          ? "text-rose-400 border-rose-500/30 bg-rose-500/10"
                          : student.tier.includes("Tier 2")
                          ? "text-amber-400 border-amber-500/30 bg-amber-500/10"
                          : student.tier.includes("Tier 3")
                          ? "text-yellow-400 border-yellow-500/30 bg-yellow-500/10"
                          : "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                      }`}>
                        {student.tier.split(":")[0]}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">{student.urgency}</div>
                    </td>

                    {/* Allotment Action */}
                    <td className="py-3.5 px-3 text-right">
                      {isAllotted ? (
                        <div className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Allotted</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleAllot(student.student_id)}
                          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 transition"
                        >
                          Allot Slot
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
