import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../api/api";
import { RiskBadge } from "../components/RiskBadge";
import { ShapWaterfall } from "../components/ShapWaterfall";
import { BehavioralRadar } from "../components/BehavioralRadar";
import { 
  ShieldAlert, 
  Sparkles, 
  BookOpen, 
  Target, 
  HeartHandshake, 
  MessageSquare,
  TrendingDown,
  TrendingUp,
  CheckCircle,
  Clock
} from "lucide-react";

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const studentId = user?.student_id || "STU-1001";

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await api.getStudentProfile(studentId);
        setProfile(data);
      } catch (err) {
        console.error("Error fetching student profile:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [studentId]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
      </div>
    );
  }

  const student = profile?.student || {};
  const latestPred = profile?.latest_prediction || {};
  const shapData = latestPred?.shap_explanation || null;
  const recommendations = latestPred?.recommendations || {};
  const interventions = profile?.interventions || [];
  const counselling = profile?.counselling_sessions || [];
  const feedback = profile?.feedback || [];
  const alerts = profile?.alerts || [];

  const riskProb = latestPred?.risk_probability || 0.0;
  const riskPercent = Math.round(riskProb * 100);

  return (
    <div className="space-y-6">
      {/* Welcome & Risk Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-7 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-300">
                STUDENT EARLY INTERVENTION PORTAL
              </span>
              <span className="text-xs text-slate-400">ID: {studentId}</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold text-white">
              Welcome back, {student.name || user?.name}!
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Department of {student.department || "Computer Science"} • Semester {student.semester || 2}
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-800/80 bg-slate-950/60 p-4">
            <div className="text-right">
              <div className="text-[11px] font-medium text-slate-400">Current Risk Assessment</div>
              <div className="mt-1">
                <RiskBadge level={latestPred.risk_level || "Low"} probability={riskProb} size="lg" />
              </div>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-400">
              <span className="text-lg font-bold">{riskPercent}%</span>
            </div>
          </div>
        </div>

        {/* Active Early Warning Banner if any */}
        {alerts.length > 0 && alerts[0].status === "Active" && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div className="text-xs">
              <h4 className="font-semibold text-rose-300">Early Warning Alert Active</h4>
              <p className="mt-0.5 text-rose-200/80">
                Primary factors: {alerts[0].primary_factors?.join(", ")}.
                Recommended Action: {alerts[0].recommended_action}.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Multimodal Analysis Grid: Academic & Behavioral */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Behavioral Analytics Component */}
        <BehavioralRadar behaviorData={profile?.behavioral_profile} />

        {/* Academic Performance Snapshot */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-400">
                <BookOpen className="h-3.5 w-3.5" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-white">Academic Registrar Snapshot</h3>
                <p className="text-[11px] text-slate-400">Curricular units, approval rates, and semester GPA</p>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3">
              <span className="text-[10px] text-slate-400">1st Sem Approved</span>
              <div className="mt-1 text-base font-bold text-white">
                {latestPred.academic_features?.approved_1 || 5} / {latestPred.academic_features?.enrolled_1 || 6}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3">
              <span className="text-[10px] text-slate-400">2nd Sem Approved</span>
              <div className="mt-1 text-base font-bold text-white">
                {latestPred.academic_features?.approved_2 || 5} / {latestPred.academic_features?.enrolled_2 || 6}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3">
              <span className="text-[10px] text-slate-400">Tuition Status</span>
              <div className="mt-1 text-xs font-semibold text-emerald-400">
                {latestPred.academic_features?.tuition_fees_up_to_date === 0 ? (
                  <span className="text-rose-400">Pending</span>
                ) : (
                  "Up to Date"
                )}
              </div>
            </div>
          </div>

          {/* Longitudinal Reassessment Delta */}
          {profile?.prediction_history?.length >= 2 && (
            <div className="mt-4 rounded-xl border border-slate-800/80 bg-slate-950/40 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 font-medium">Intervention Progress Delta</span>
                <span className="flex items-center gap-1 font-semibold text-emerald-400">
                  <TrendingDown className="h-3.5 w-3.5" />
                  Risk reduced by {Math.round((profile.prediction_history[1].risk_probability - latestPred.risk_probability) * 100)}%
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Initial Risk: {Math.round(profile.prediction_history[1].risk_probability * 100)}% → Latest Reassessment: {riskPercent}%
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Real SHAP Explainable AI Waterfall Component */}
      <ShapWaterfall shapData={shapData} />

      {/* Personalized Action Recommendations */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="flex items-center gap-2 border-b border-slate-800/80 pb-4">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-white">Personalized Recommendations & Support Plan</h3>
            <p className="text-[11px] text-slate-400">Generated dynamically from your academic and behavioral risk factors</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {recommendations.student_actions?.map((act, idx) => (
            <div key={idx} className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
                  {act.category}
                </span>
                <span className={`text-[10px] font-medium ${act.priority === "High" ? "text-rose-400" : "text-slate-400"}`}>
                  Priority: {act.priority}
                </span>
              </div>
              <h4 className="mt-2 text-xs font-semibold text-white">{act.title}</h4>
              <p className="mt-1 text-xs text-slate-300">{act.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Active Interventions & Goals */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-4">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
              <Target className="h-3.5 w-3.5" />
            </span>
            <h3 className="text-sm font-semibold text-white">Intervention Action Plans & Goals</h3>
          </div>

          <div className="mt-4 space-y-3">
            {interventions.length === 0 ? (
              <p className="text-xs text-slate-400">No active intervention plans assigned.</p>
            ) : (
              interventions.map((intv, idx) => (
                <div key={idx} className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200">{intv.problem}</span>
                    <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-indigo-400">
                      {intv.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    <strong className="text-indigo-400">Goal: </strong>{intv.goal}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    <strong className="text-slate-300">Action: </strong>{intv.action}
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
                </div>
              ))
            )}
          </div>
        </div>

        {/* Faculty Feedback & Counselling Timeline */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-4">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-purple-500/20 text-purple-400">
              <MessageSquare className="h-3.5 w-3.5" />
            </span>
            <h3 className="text-sm font-semibold text-white">Faculty Feedback & Mentoring Notes</h3>
          </div>

          <div className="mt-4 space-y-3">
            {feedback.length === 0 ? (
              <p className="text-xs text-slate-400">No feedback notes from faculty yet.</p>
            ) : (
              feedback.map((fb, idx) => (
                <div key={idx} className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-purple-300">{fb.faculty_name}</span>
                    <span className="text-[10px] text-slate-400">{fb.timestamp?.split("T")[0]}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-200">{fb.message}</p>
                  <span className="mt-2 inline-block rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                    Category: {fb.category}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
