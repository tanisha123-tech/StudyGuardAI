import React, { useState, useEffect } from "react";
import { api } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { Modal } from "../components/Modal";
import { MessageSquareQuote, PlusCircle, Search, Calendar, UserCheck } from "lucide-react";

export const FeedbackPage = () => {
  const { user, isFaculty, isAdmin, isStudent } = useAuth();
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    student_id: isStudent ? user?.student_id : "STU-1001",
    student_name: "",
    category: "Academic Progress",
    message: ""
  });

  const fetchFeedback = async () => {
    try {
      const studentId = isStudent ? user?.student_id : null;
      const data = await api.listFeedback(studentId);
      setFeedbackList(data.feedback || []);
    } catch (err) {
      console.error("Failed to load feedback:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createFeedback({
        ...formData,
        faculty_name: user?.name || "Dr. Sarah Jenkins",
        timestamp: new Date().toISOString()
      });
      setIsModalOpen(false);
      setFormData({
        student_id: isStudent ? user?.student_id : "STU-1001",
        student_name: "",
        category: "Academic Progress",
        message: ""
      });
      fetchFeedback();
    } catch (err) {
      alert("Error submitting feedback: " + err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
      </div>
    );
  }

  const filtered = feedbackList.filter((fb) => {
    const q = search.toLowerCase();
    return (
      fb.message?.toLowerCase().includes(q) ||
      fb.faculty_name?.toLowerCase().includes(q) ||
      fb.student_id?.toLowerCase().includes(q) ||
      fb.category?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-white">Faculty Mentoring Feedback</h1>
          <p className="mt-1 text-xs text-slate-400">
            DFD 2.10: Direct qualitative feedback from academic mentors and advisors
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search feedback..."
              className="rounded-xl border border-slate-700 bg-slate-950/60 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {(isFaculty || isAdmin) && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-cyan-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg shadow-cyan-600/30 hover:bg-cyan-500"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Post New Feedback</span>
            </button>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">
              No feedback notes found.
            </div>
          ) : (
            filtered.map((fb, idx) => (
              <div
                key={fb.id || fb.feedback_id || idx}
                className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-4 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-cyan-300">{fb.faculty_name}</span>
                    <span className="text-slate-500">→</span>
                    <span className="text-slate-300 font-medium">Student: {fb.student_id}</span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {fb.timestamp?.replace("T", " ").slice(0, 16)}
                  </span>
                </div>

                <p className="mt-2 text-slate-200 leading-relaxed">{fb.message}</p>

                <div className="mt-3 flex items-center justify-between border-t border-slate-800/60 pt-2 text-[10px]">
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-400">
                    Category: {fb.category}
                  </span>
                  <span className="text-emerald-400 font-medium">Delivered to Student</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Submit Mentoring Feedback">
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
            <label className="block font-medium text-slate-300">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            >
              <option value="Academic Progress">Academic Progress</option>
              <option value="Classroom Engagement">Classroom Engagement</option>
              <option value="Attendance & Punctuality">Attendance & Punctuality</option>
              <option value="General Encouragement">General Encouragement</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-300">Feedback Message</label>
            <textarea
              required
              rows={4}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              placeholder="Provide constructive guidance or positive reinforcement..."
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
              className="rounded-lg bg-cyan-600 px-4 py-1.5 font-semibold text-white hover:bg-cyan-500"
            >
              Post Feedback
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
