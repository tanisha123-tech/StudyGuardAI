import React, { useState, useEffect } from "react";
import { api } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { Modal } from "../components/Modal";
import {
  Target,
  PlusCircle,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  ArrowRight,
  TrendingUp
} from "lucide-react";

export const InterventionsPage = () => {
  const { user, isFaculty, isAdmin, isStudent } = useAuth();
  const [interventions, setInterventions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    student_id: isStudent ? user?.student_id : "STU-1001",
    student_name: "",
    problem: "",
    goal: "",
    action: "",
    follow_up: "2 weeks"
  });

  const [updateProgressVal, setUpdateProgressVal] = useState(50);
  const [updateStatusVal, setUpdateStatusVal] = useState("In Progress");
  const [updateNote, setUpdateNote] = useState("");

  const fetchInterventions = async () => {
    try {
      const studentId = isStudent ? user?.student_id : null;
      const data = await api.listInterventions(studentId);
      setInterventions(data.interventions || []);
    } catch (err) {
      console.error("Failed to load interventions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterventions();
  }, [user]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.createIntervention({
        ...formData,
        status: "In Progress",
        progress: 15,
        milestones: [
          { title: "Initial Diagnostic & Action Plan Formulated", completed: true },
          { title: "Mid-Term Review & Check-in", completed: false },
          { title: "End-of-Term Reassessment & Completion", completed: false }
        ]
      });
      setIsModalOpen(false);
      setFormData({
        student_id: isStudent ? user?.student_id : "STU-1001",
        student_name: "",
        problem: "",
        goal: "",
        action: "",
        follow_up: "2 weeks"
      });
      fetchInterventions();
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selectedPlan) return;
    try {
      await api.updateIntervention(selectedPlan.id || selectedPlan.intervention_id, {
        progress: Number(updateProgressVal),
        status: updateStatusVal,
        note: updateNote || `Progress updated to ${updateProgressVal}%`
      });
      setSelectedPlan(null);
      setUpdateNote("");
      fetchInterventions();
    } catch (err) {
      alert("Error updating plan: " + err.message);
    }
  };

  const toggleMilestone = async (plan, mIdx) => {
    if (isStudent) return; // students view only
    const updatedMilestones = [...(plan.milestones || [])];
    updatedMilestones[mIdx].completed = !updatedMilestones[mIdx].completed;
    
    // Auto-calculate progress based on completed milestones
    const completedCount = updatedMilestones.filter((m) => m.completed).length;
    const newProgress = Math.round((completedCount / updatedMilestones.length) * 100);
    const newStatus = newProgress === 100 ? "Completed" : "In Progress";

    try {
      await api.updateIntervention(plan.id || plan.intervention_id, {
        milestones: updatedMilestones,
        progress: newProgress,
        status: newStatus,
        note: `Milestone "${updatedMilestones[mIdx].title}" marked ${updatedMilestones[mIdx].completed ? "Completed" : "Incomplete"}`
      });
      fetchInterventions();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
      </div>
    );
  }

  const filtered = interventions.filter((i) => {
    const q = search.toLowerCase();
    return (
      i.student_name?.toLowerCase().includes(q) ||
      i.student_id?.toLowerCase().includes(q) ||
      i.problem?.toLowerCase().includes(q) ||
      i.goal?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-white">Intervention & Early Support Plans</h1>
          <p className="mt-1 text-xs text-slate-400">
            DFD 2.10: Formulate measurable goals, track milestone progress, and record longitudinal status
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search interventions..."
              className="rounded-xl border border-slate-700 bg-slate-950/60 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {(isFaculty || isAdmin) && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-500"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Create Intervention Plan</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid of Intervention Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {filtered.length === 0 ? (
          <div className="col-span-2 rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center text-xs text-slate-500">
            No active intervention plans recorded.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id || item.intervention_id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-5"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
                      <Target className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-semibold text-white">
                      {item.student_name} ({item.student_id})
                    </span>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                      item.status === "Completed"
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-xs">
                  <div className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3">
                    <span className="text-[10px] font-semibold text-rose-400 uppercase">Identified Problem</span>
                    <p className="mt-0.5 text-slate-200">{item.problem}</p>
                  </div>

                  <div className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3">
                    <span className="text-[10px] font-semibold text-indigo-400 uppercase">Measurable Target Goal</span>
                    <p className="mt-0.5 text-slate-200">{item.goal}</p>
                  </div>

                  <div className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3">
                    <span className="text-[10px] font-semibold text-emerald-400 uppercase">Intervention Action</span>
                    <p className="mt-0.5 text-slate-300">{item.action} • Follow-up: {item.follow_up}</p>
                  </div>
                </div>

                {/* Milestones checklist */}
                {item.milestones && (
                  <div className="mt-4 rounded-xl border border-slate-800/80 bg-slate-950/30 p-3">
                    <span className="text-[10px] font-semibold uppercase text-slate-400">Action Plan Milestones</span>
                    <div className="mt-2 space-y-2 text-xs">
                      {item.milestones.map((m, mIdx) => (
                        <div
                          key={mIdx}
                          onClick={() => toggleMilestone(item, mIdx)}
                          className={`flex items-center gap-2 cursor-pointer transition ${
                            m.completed ? "text-slate-500" : "text-slate-300 hover:text-white"
                          }`}
                        >
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 ${m.completed ? "text-emerald-400" : "text-slate-600"}`}
                          />
                          <span className={m.completed ? "line-through text-slate-500" : ""}>{m.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Progress bar and update button */}
              <div className="mt-5 border-t border-slate-800/80 pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Goal Completion Progress</span>
                  <span className="font-semibold text-emerald-400">{item.progress || 0}%</span>
                </div>

                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-700"
                    style={{ width: `${item.progress || 0}%` }}
                  />
                </div>

                {(isFaculty || isAdmin) && (
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={() => {
                        setSelectedPlan(item);
                        setUpdateProgressVal(item.progress || 0);
                        setUpdateStatusVal(item.status || "In Progress");
                      }}
                      className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
                    >
                      Update Progress & Status
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal: Create Intervention */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Intervention Plan">
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-slate-300">Student ID</label>
            <input
              type="text"
              required
              value={formData.student_id}
              onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
              placeholder="STU-1001"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-300">Student Name</label>
            <input
              type="text"
              required
              value={formData.student_name}
              onChange={(e) => setFormData({ ...formData, student_name: e.target.value })}
              placeholder="Alex Morgan"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-300">Identified Problem</label>
            <input
              type="text"
              required
              value={formData.problem}
              onChange={(e) => setFormData({ ...formData, problem: e.target.value })}
              placeholder="e.g. Sub-50% semester pass rate and high absenteeism"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-300">Target Goal</label>
            <input
              type="text"
              required
              value={formData.goal}
              onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
              placeholder="e.g. Clear outstanding 1st sem units and achieve >85% attendance"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-300">Action Plan</label>
            <textarea
              required
              rows={2}
              value={formData.action}
              onChange={(e) => setFormData({ ...formData, action: e.target.value })}
              placeholder="e.g. Weekly peer mentoring + schedule realignment"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-300">Follow-up Interval</label>
            <input
              type="text"
              value={formData.follow_up}
              onChange={(e) => setFormData({ ...formData, follow_up: e.target.value })}
              placeholder="2 weeks"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-1.5 font-semibold text-white hover:bg-emerald-500"
            >
              Initialize Intervention
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Update Progress */}
      <Modal isOpen={!!selectedPlan} onClose={() => setSelectedPlan(null)} title="Update Intervention Progress">
        <form onSubmit={handleUpdate} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-slate-300">Status</label>
            <select
              value={updateStatusVal}
              onChange={(e) => setUpdateStatusVal(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            >
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Under Review">Under Review</option>
              <option value="Paused">Paused</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between font-medium text-slate-300">
              <span>Goal Progress Percentage</span>
              <span className="text-emerald-400 font-bold">{updateProgressVal}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={updateProgressVal}
              onChange={(e) => setUpdateProgressVal(e.target.value)}
              className="mt-2 w-full accent-emerald-500"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-300">Progress Update Note (Appended to History)</label>
            <textarea
              rows={2}
              value={updateNote}
              onChange={(e) => setUpdateNote(e.target.value)}
              placeholder="e.g. Student attended all mentoring sessions this week."
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSelectedPlan(null)}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-1.5 font-semibold text-white hover:bg-indigo-500"
            >
              Save Update
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
