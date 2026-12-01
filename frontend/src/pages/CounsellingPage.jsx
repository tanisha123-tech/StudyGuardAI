import React, { useState, useEffect } from "react";
import { api } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { Modal } from "../components/Modal";
import {
  HeartHandshake,
  Calendar,
  User,
  PlusCircle,
  Search,
  CheckCircle2,
  Clock,
  FileText
} from "lucide-react";

export const CounsellingPage = () => {
  const { user, isFaculty, isAdmin, isStudent } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    student_id: isStudent ? user?.student_id : "STU-1001",
    student_name: "",
    session_type: "Academic Support",
    identified_concern: "",
    discussion_notes: "",
    recommended_actions: "",
    goals: "",
    follow_up_date: ""
  });

  const fetchSessions = async () => {
    try {
      const studentId = isStudent ? user?.student_id : null;
      const data = await api.listCounselling(studentId);
      setSessions(data.sessions || []);
    } catch (err) {
      console.error("Failed to load counselling sessions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createCounselling({
        ...formData,
        counsellor_name: user?.name || "Academic Advisor",
        date: new Date().toISOString().split("T")[0],
        status: "Completed"
      });
      setIsModalOpen(false);
      setFormData({
        student_id: isStudent ? user?.student_id : "STU-1001",
        student_name: "",
        session_type: "Academic Support",
        identified_concern: "",
        discussion_notes: "",
        recommended_actions: "",
        goals: "",
        follow_up_date: ""
      });
      fetchSessions();
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
      </div>
    );
  }

  const filtered = sessions.filter((s) => {
    const q = search.toLowerCase();
    return (
      s.student_name?.toLowerCase().includes(q) ||
      s.student_id?.toLowerCase().includes(q) ||
      s.session_type?.toLowerCase().includes(q) ||
      s.identified_concern?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-white">Counselling & Mentoring Management</h1>
          <p className="mt-1 text-xs text-slate-400">
            DFD 2.10: Formalize student-counsellor engagement sessions, problem identification, and follow-up milestones
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sessions..."
              className="rounded-xl border border-slate-700 bg-slate-950/60 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {(isFaculty || isAdmin) && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-purple-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg shadow-purple-600/30 hover:bg-purple-500"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Log Counselling Session</span>
            </button>
          )}
        </div>
      </div>

      {/* Timeline Sessions List */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h3 className="text-sm font-semibold text-white">Chronological Counselling Timeline</h3>
        <p className="text-xs text-slate-400">Permanent session records with identified root causes and support actions</p>

        <div className="mt-6 space-y-4">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No counselling sessions recorded yet.
            </div>
          ) : (
            filtered.map((session, idx) => (
              <div
                key={session.id || session.session_id || idx}
                className="relative rounded-2xl border border-slate-800/80 bg-slate-950/40 p-5 pl-6"
              >
                <div className="absolute left-0 top-6 h-8 w-1 rounded-r-full bg-purple-500" />
                
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-purple-500/20 px-2 py-0.5 text-[10px] font-semibold text-purple-300">
                      {session.session_type}
                    </span>
                    <span className="font-semibold text-white">
                      {session.student_name} ({session.student_id})
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{session.date}</span>
                    <span>• Counsellor: <strong className="text-slate-200">{session.counsellor_name}</strong></span>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-slate-800/60 bg-slate-900/60 p-3">
                    <span className="text-[10px] uppercase font-semibold text-purple-400">Identified Root Concern</span>
                    <p className="mt-1 text-slate-200">{session.identified_concern}</p>
                  </div>
                  <div className="rounded-xl border border-slate-800/60 bg-slate-900/60 p-3">
                    <span className="text-[10px] uppercase font-semibold text-cyan-400">Recommended Actions & Goals</span>
                    <p className="mt-1 text-slate-200">{session.goals || session.recommended_actions}</p>
                  </div>
                </div>

                {session.discussion_notes && (
                  <div className="mt-3 text-xs text-slate-400">
                    <strong className="text-slate-300">Discussion Details: </strong>
                    {session.discussion_notes}
                  </div>
                )}

                <div className="mt-3 flex items-center justify-between border-t border-slate-800/60 pt-2.5 text-[11px]">
                  <span className="text-slate-400">
                    Follow-up Scheduled: <strong className="text-purple-300">{session.follow_up_date || "As Needed"}</strong>
                  </span>
                  <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-medium text-emerald-400">
                    {session.status || "Recorded"}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Log New Counselling Session">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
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
            <label className="block font-medium text-slate-300">Session Type</label>
            <select
              value={formData.session_type}
              onChange={(e) => setFormData({ ...formData, session_type: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            >
              <option value="Academic Support">Academic Support</option>
              <option value="Behavioral Support">Behavioral Support</option>
              <option value="Attendance Support">Attendance Support</option>
              <option value="Engagement Support">Engagement Support</option>
              <option value="Career Guidance">Career Guidance</option>
              <option value="General Counselling">General Counselling</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-300">Identified Problem / Concern</label>
            <input
              type="text"
              required
              value={formData.identified_concern}
              onChange={(e) => setFormData({ ...formData, identified_concern: e.target.value })}
              placeholder="e.g. Sub-50% pass rate in semester 1 and 8+ absences"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-300">Discussion Notes</label>
            <textarea
              required
              rows={3}
              value={formData.discussion_notes}
              onChange={(e) => setFormData({ ...formData, discussion_notes: e.target.value })}
              placeholder="Notes on student background, context, and root causes..."
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-300">Action Plan & Measurable Goals</label>
            <input
              type="text"
              required
              value={formData.goals}
              onChange={(e) => setFormData({ ...formData, goals: e.target.value })}
              placeholder="e.g. Weekly peer tutoring + attendance monitoring"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-300">Follow-up Date</label>
            <input
              type="date"
              required
              value={formData.follow_up_date}
              onChange={(e) => setFormData({ ...formData, follow_up_date: e.target.value })}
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
              className="rounded-lg bg-purple-600 px-4 py-1.5 font-semibold text-white hover:bg-purple-500"
            >
              Save Session Record
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
