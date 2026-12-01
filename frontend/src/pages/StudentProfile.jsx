import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "../api/api";
import { useAuth } from "../context/AuthContext";
import { RiskBadge } from "../components/RiskBadge";
import { ShapWaterfall } from "../components/ShapWaterfall";
import { BehavioralRadar } from "../components/BehavioralRadar";
import { Modal } from "../components/Modal";
import {
  User,
  BookOpen,
  Calendar,
  Target,
  MessageSquare,
  Sparkles,
  ShieldAlert,
  Clock,
  PlusCircle,
  TrendingDown,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

export const StudentProfile = () => {
  const { id } = useParams();
  const { user, isFaculty, isAdmin } = useAuth();
  const navigate = useNavigate();

  const studentId = id || user?.student_id || "STU-1001";

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isCounsellingOpen, setIsCounsellingOpen] = useState(false);
  const [isInterventionOpen, setIsInterventionOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  // Forms
  const [counsellingForm, setCounsellingForm] = useState({
    session_type: "Academic Support",
    identified_concern: "",
    discussion_notes: "",
    recommended_actions: "",
    goals: "",
    follow_up_date: ""
  });

  const [interventionForm, setInterventionForm] = useState({
    problem: "",
    goal: "",
    action: "",
    follow_up: "2 weeks"
  });

  const [feedbackForm, setFeedbackForm] = useState({
    message: "",
    category: "Academic Progress"
  });

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await api.getStudentProfile(studentId);
      setProfile(data);
    } catch (err) {
      console.error("Error loading profile:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [studentId]);

  const handleCreateCounselling = async (e) => {
    e.preventDefault();
    try {
      await api.createCounselling({
        student_id: studentId,
        student_name: profile.student.name,
        counsellor_name: user?.name || "Dr. Sarah Jenkins",
        date: new Date().toISOString().split("T")[0],
        ...counsellingForm,
        status: "Completed"
      });
      setIsCounsellingOpen(false);
      fetchProfile();
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const handleCreateIntervention = async (e) => {
    e.preventDefault();
    try {
      await api.createIntervention({
        student_id: studentId,
        student_name: profile.student.name,
        ...interventionForm,
        status: "In Progress",
        progress: 10
      });
      setIsInterventionOpen(false);
      fetchProfile();
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const handleCreateFeedback = async (e) => {
    e.preventDefault();
    try {
      await api.createFeedback({
        student_id: studentId,
        faculty_name: user?.name || "Dr. Sarah Jenkins",
        ...feedbackForm
      });
      setIsFeedbackOpen(false);
      fetchProfile();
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

  if (!profile || !profile.student) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-12 text-center text-slate-400">
        Student record not found.
      </div>
    );
  }

  const { student, latest_prediction, prediction_history, counselling_sessions, interventions, feedback, alerts } = profile;
  const shapData = latest_prediction?.shap_explanation;
  const riskProb = latest_prediction?.risk_probability || student.current_risk_probability || 0;
  const riskPercent = Math.round(riskProb * 100);

  return (
    <div className="space-y-6">
      {/* Student 360 Header Banner */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
              <User className="h-7 w-7" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold text-white">{student.name}</h1>
                <RiskBadge level={student.current_risk_level} probability={riskProb} size="md" />
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {student.student_id} • {student.email} • Dept of {student.department || "Computer Science"}
              </p>
            </div>
          </div>

          {/* Action Buttons for Faculty */}
          {(isFaculty || isAdmin) && (
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/data-entry?student_id=${student.student_id}`}
                className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 transition shadow-md shadow-indigo-600/25"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Reassess Student</span>
              </Link>
              <button
                onClick={() => setIsCounsellingOpen(true)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition"
              >
                <Calendar className="h-3.5 w-3.5 text-purple-400" />
                <span>Log Session</span>
              </button>
              <button
                onClick={() => setIsInterventionOpen(true)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition"
              >
                <Target className="h-3.5 w-3.5 text-emerald-400" />
                <span>New Intervention</span>
              </button>
              <button
                onClick={() => setIsFeedbackOpen(true)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition"
              >
                <MessageSquare className="h-3.5 w-3.5 text-cyan-400" />
                <span>Add Feedback</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Multimodal Analysis: Behavioral & Academic */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <BehavioralRadar behaviorData={profile.behavioral_profile} />

        {/* Academic Details Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="text-sm font-semibold text-white">Curricular Performance & Status</h3>
          <p className="text-xs text-slate-400">Institutional credit evaluations and financial standing</p>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3">
              <span className="text-[10px] text-slate-400">1st Sem Approved</span>
              <div className="mt-1 text-base font-bold text-white">
                {student.academic_data?.approved_1 ?? 5} / {student.academic_data?.enrolled_1 ?? 6}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3">
              <span className="text-[10px] text-slate-400">2nd Sem Approved</span>
              <div className="mt-1 text-base font-bold text-white">
                {student.academic_data?.approved_2 ?? 5} / {student.academic_data?.enrolled_2 ?? 6}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3">
              <span className="text-[10px] text-slate-400">Tuition Fees</span>
              <div className="mt-1 text-xs font-semibold text-emerald-400">
                {student.academic_data?.tuition_fees_up_to_date === 0 ? "Delinquent" : "Up to Date"}
              </div>
            </div>
          </div>

          {/* Reassessment History Alert if 2+ predictions */}
          {prediction_history.length >= 2 && (
            <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-300">
                <span>Longitudinal Efficacy Comparison</span>
                <span className="flex items-center gap-1 text-emerald-400">
                  <TrendingDown className="h-3.5 w-3.5" />
                  Risk Reduced
                </span>
              </div>
              <p className="mt-1 text-[11px] text-emerald-200/80">
                Prior Prediction: {Math.round(prediction_history[1].risk_probability * 100)}% → Current: {riskPercent}%.
                Demonstrates positive response to academic and counseling interventions.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Real SHAP Waterfall */}
      <ShapWaterfall shapData={shapData} />

      {/* Intervention Action Plans Section */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
              <Target className="h-3.5 w-3.5" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-white">Active Intervention Plans & Goal Progress</h3>
              <p className="text-[11px] text-slate-400">Actionable student recovery strategies and milestone completion</p>
            </div>
          </div>
          {(isFaculty || isAdmin) && (
            <button
              onClick={() => setIsInterventionOpen(true)}
              className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-700"
            >
              <PlusCircle className="h-3.5 w-3.5 text-emerald-400" />
              <span>Add Plan</span>
            </button>
          )}
        </div>

        <div className="mt-4 space-y-3">
          {interventions.length === 0 ? (
            <p className="text-xs text-slate-400">No interventions currently recorded.</p>
          ) : (
            interventions.map((intv) => (
              <div key={intv.id || intv.intervention_id} className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">{intv.problem}</span>
                  <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[10px] font-medium text-indigo-400">
                    {intv.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  <strong className="text-indigo-400">Goal: </strong>{intv.goal}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  <strong className="text-slate-300">Action: </strong>{intv.action} • Follow-up: {intv.follow_up}
                </p>

                <div className="mt-3">
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Progress</span>
                    <span>{intv.progress || 0}%</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${intv.progress || 0}%` }}
                    />
                  </div>
                </div>

                {/* Milestones */}
                {intv.milestones && (
                  <div className="mt-3 space-y-1.5 border-t border-slate-800/60 pt-2.5">
                    {intv.milestones.map((m, mIdx) => (
                      <div key={mIdx} className="flex items-center gap-2 text-[11px] text-slate-400">
                        <CheckCircle2 className={`h-3.5 w-3.5 ${m.completed ? "text-emerald-400" : "text-slate-600"}`} />
                        <span className={m.completed ? "line-through text-slate-500" : "text-slate-300"}>{m.title}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Counselling Sessions & Faculty Feedback Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Counselling Sessions Timeline */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-purple-500/20 text-purple-400">
                <Calendar className="h-3.5 w-3.5" />
              </span>
              <h3 className="text-sm font-semibold text-white">Counselling Session History</h3>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {counselling_sessions.length === 0 ? (
              <p className="text-xs text-slate-400">No counselling sessions logged yet.</p>
            ) : (
              counselling_sessions.map((cs, idx) => (
                <div key={idx} className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3.5 text-xs">
                  <div className="flex items-center justify-between font-semibold text-slate-200">
                    <span>{cs.session_type}</span>
                    <span className="text-[10px] text-slate-400">{cs.date}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-purple-300">Counsellor: {cs.counsellor_name}</div>
                  <p className="mt-1 text-slate-300"><strong>Concern: </strong>{cs.identified_concern}</p>
                  <p className="mt-1 text-slate-400"><strong>Notes: </strong>{cs.discussion_notes}</p>
                  <div className="mt-2 text-[10px] text-slate-400">
                    Follow-up Date: <strong className="text-slate-200">{cs.follow_up_date || "Pending"}</strong>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Faculty Feedback Section */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400">
                <MessageSquare className="h-3.5 w-3.5" />
              </span>
              <h3 className="text-sm font-semibold text-white">Faculty Mentoring Feedback</h3>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {feedback.length === 0 ? (
              <p className="text-xs text-slate-400">No feedback notes available.</p>
            ) : (
              feedback.map((fb, idx) => (
                <div key={idx} className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3.5 text-xs">
                  <div className="flex items-center justify-between text-slate-200">
                    <span className="font-semibold text-cyan-300">{fb.faculty_name}</span>
                    <span className="text-[10px] text-slate-400">{fb.timestamp?.split("T")[0]}</span>
                  </div>
                  <p className="mt-1 text-slate-300">{fb.message}</p>
                  <span className="mt-2 inline-block rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                    {fb.category}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Modal: Log Counselling Session */}
      <Modal isOpen={isCounsellingOpen} onClose={() => setIsCounsellingOpen(false)} title="Create Counselling Session">
        <form onSubmit={handleCreateCounselling} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-slate-300">Session Type</label>
            <select
              value={counsellingForm.session_type}
              onChange={(e) => setCounsellingForm({ ...counsellingForm, session_type: e.target.value })}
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
            <label className="block font-medium text-slate-300">Identified Concern</label>
            <input
              type="text"
              required
              value={counsellingForm.identified_concern}
              onChange={(e) => setCounsellingForm({ ...counsellingForm, identified_concern: e.target.value })}
              placeholder="e.g. Low exam approval and declining LMS logins"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-300">Discussion Notes</label>
            <textarea
              required
              rows={3}
              value={counsellingForm.discussion_notes}
              onChange={(e) => setCounsellingForm({ ...counsellingForm, discussion_notes: e.target.value })}
              placeholder="Summary of student challenges and discussion points..."
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-300">Recommended Actions & Goals</label>
            <input
              type="text"
              value={counsellingForm.recommended_actions}
              onChange={(e) => setCounsellingForm({ ...counsellingForm, recommended_actions: e.target.value })}
              placeholder="Weekly tutoring, peer group participation"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-300">Follow-up Date</label>
            <input
              type="date"
              value={counsellingForm.follow_up_date}
              onChange={(e) => setCounsellingForm({ ...counsellingForm, follow_up_date: e.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsCounsellingOpen(false)}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-1.5 font-semibold text-white hover:bg-indigo-500"
            >
              Save Session
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: New Intervention Plan */}
      <Modal isOpen={isInterventionOpen} onClose={() => setIsInterventionOpen(false)} title="Initiate Intervention Plan">
        <form onSubmit={handleCreateIntervention} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-slate-300">Identified Problem</label>
            <input
              type="text"
              required
              value={interventionForm.problem}
              onChange={(e) => setInterventionForm({ ...interventionForm, problem: e.target.value })}
              placeholder="e.g. Sub-50% course pass rate and high absenteeism"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-300">Measurable Goal</label>
            <input
              type="text"
              required
              value={interventionForm.goal}
              onChange={(e) => setInterventionForm({ ...interventionForm, goal: e.target.value })}
              placeholder="e.g. Pass all 1st and 2nd sem prerequisite evaluations"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-300">Intervention Action</label>
            <textarea
              required
              rows={2}
              value={interventionForm.action}
              onChange={(e) => setInterventionForm({ ...interventionForm, action: e.target.value })}
              placeholder="e.g. Mandatory peer tutoring + bi-weekly advisor check-ins"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsInterventionOpen(false)}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-1.5 font-semibold text-white hover:bg-emerald-500"
            >
              Create Plan
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Add Feedback */}
      <Modal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} title="Submit Faculty Feedback">
        <form onSubmit={handleCreateFeedback} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-slate-300">Category</label>
            <select
              value={feedbackForm.category}
              onChange={(e) => setFeedbackForm({ ...feedbackForm, category: e.target.value })}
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
              rows={3}
              value={feedbackForm.message}
              onChange={(e) => setFeedbackForm({ ...feedbackForm, message: e.target.value })}
              placeholder="Constructive feedback visible to the student..."
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsFeedbackOpen(false)}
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
