import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/api";
import { RiskBadge } from "../components/RiskBadge";
import { ShapWaterfall } from "../components/ShapWaterfall";
import { BehavioralRadar } from "../components/BehavioralRadar";
import { 
  Sparkles, 
  BookOpen, 
  Activity, 
  ShieldCheck, 
  RotateCcw, 
  CheckCircle2, 
  AlertTriangle 
} from "lucide-react";

export const DataEntry = () => {
  const [searchParams] = useSearchParams();
  const prefillId = searchParams.get("student_id") || "";

  const initialForm = {
    student_id: prefillId || `STU-${Math.floor(1000 + Math.random() * 9000)}`,
    student_name: "",
    department: "Computer Science",
    // Academic fields
    "Curricular units 1st sem (enrolled)": 6,
    "Curricular units 1st sem (evaluations)": 6,
    "Curricular units 1st sem (approved)": 5,
    "Curricular units 1st sem (grade)": 13.5,
    "Curricular units 2nd sem (enrolled)": 6,
    "Curricular units 2nd sem (evaluations)": 6,
    "Curricular units 2nd sem (approved)": 5,
    "Curricular units 2nd sem (grade)": 13.0,
    "Tuition fees up to date": 1,
    "Debtor": 0,
    "Scholarship holder": 0,
    "Age at enrollment": 20,
    // Behavioral & LMS Telemetry fields
    "raisedhands": 45,
    "VisITedResources": 55,
    "AnnouncementsView": 35,
    "Discussion": 30,
    "StudentAbsenceDays": "Under-7"
  };

  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    let parsedValue = value;
    if (type === "number") {
      parsedValue = value === "" ? "" : Number(value);
    }
    setFormData((prev) => ({ ...prev, [name]: parsedValue }));
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setPredictionResult(null);

    try {
      const res = await api.predict(formData);
      setPredictionResult(res);
    } catch (err) {
      setError(err.message || "Failed to generate prediction.");
    } finally {
      setLoading(false);
    }
  };

  const loadPreset = (type) => {
    if (type === "high_risk") {
      setFormData({
        ...formData,
        student_name: "Marcus Miller",
        "Curricular units 1st sem (approved)": 1,
        "Curricular units 1st sem (grade)": 7.0,
        "Curricular units 2nd sem (approved)": 0,
        "Curricular units 2nd sem (grade)": 4.5,
        "Tuition fees up to date": 0,
        "Debtor": 1,
        "raisedhands": 8,
        "VisITedResources": 12,
        "AnnouncementsView": 4,
        "Discussion": 6,
        "StudentAbsenceDays": "Above-7"
      });
    } else if (type === "low_risk") {
      setFormData({
        ...formData,
        student_name: "Sophia Chen",
        "Curricular units 1st sem (approved)": 6,
        "Curricular units 1st sem (grade)": 16.5,
        "Curricular units 2nd sem (approved)": 6,
        "Curricular units 2nd sem (grade)": 17.0,
        "Tuition fees up to date": 1,
        "Debtor": 0,
        "Scholarship holder": 1,
        "raisedhands": 80,
        "VisITedResources": 90,
        "AnnouncementsView": 65,
        "Discussion": 60,
        "StudentAbsenceDays": "Under-7"
      });
    } else {
      setFormData(initialForm);
    }
    setPredictionResult(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-white">Multimodal Data Entry & AI Predictor</h1>
          <p className="mt-1 text-xs text-slate-400">
            DFD 2.2 & 2.5: Enter academic registrar + LMS behavioral telemetry to compute real-time dropout risk and SHAP attribution
          </p>
        </div>

        {/* Quick presets */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Load Scenario:</span>
          <button
            type="button"
            onClick={() => loadPreset("high_risk")}
            className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
          >
            High Risk Student
          </button>
          <button
            type="button"
            onClick={() => loadPreset("low_risk")}
            className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
          >
            High Achiever
          </button>
          <button
            type="button"
            onClick={() => loadPreset("reset")}
            className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-700"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      <form onSubmit={handlePredict} className="space-y-6">
        {/* Section 1: Basic Identifiers */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-400">1. Student Identification</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs text-slate-300">Student ID</label>
              <input
                type="text"
                required
                name="student_id"
                value={formData.student_id}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300">Student Name</label>
              <input
                type="text"
                required
                name="student_name"
                value={formData.student_name}
                onChange={handleChange}
                placeholder="Full Student Name"
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300">Department</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              >
                <option value="Computer Science">Computer Science</option>
                <option value="Software Engineering">Software Engineering</option>
                <option value="Data Science">Data Science</option>
                <option value="Information Systems">Information Systems</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Academic Registrar Performance */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-indigo-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-indigo-400">2. Academic Performance Records</h3>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs text-slate-300">1st Sem Enrolled Units</label>
              <input
                type="number"
                min="0"
                max="12"
                name="Curricular units 1st sem (enrolled)"
                value={formData["Curricular units 1st sem (enrolled)"]}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300">1st Sem Approved Units</label>
              <input
                type="number"
                min="0"
                max="12"
                name="Curricular units 1st sem (approved)"
                value={formData["Curricular units 1st sem (approved)"]}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300">1st Sem Average Grade (0-20)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="20"
                name="Curricular units 1st sem (grade)"
                value={formData["Curricular units 1st sem (grade)"]}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300">2nd Sem Enrolled Units</label>
              <input
                type="number"
                min="0"
                max="12"
                name="Curricular units 2nd sem (enrolled)"
                value={formData["Curricular units 2nd sem (enrolled)"]}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300">2nd Sem Approved Units</label>
              <input
                type="number"
                min="0"
                max="12"
                name="Curricular units 2nd sem (approved)"
                value={formData["Curricular units 2nd sem (approved)"]}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300">2nd Sem Average Grade (0-20)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="20"
                name="Curricular units 2nd sem (grade)"
                value={formData["Curricular units 2nd sem (grade)"]}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300">Tuition Fees Up to Date</label>
              <select
                name="Tuition fees up to date"
                value={formData["Tuition fees up to date"]}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              >
                <option value={1}>Yes (Paid / Current)</option>
                <option value={0}>No (Delinquent)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-300">Outstanding Debtor</label>
              <select
                name="Debtor"
                value={formData["Debtor"]}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              >
                <option value={0}>No Debt</option>
                <option value={1}>Has Outstanding Debt</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 3: LMS Telemetry & Behavioral Data */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-cyan-400" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-cyan-400">3. Behavioral & LMS Telemetry Indicators</h3>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
            <div>
              <label className="block text-xs text-slate-300">Class Hand Raising (0-100)</label>
              <input
                type="number"
                min="0"
                max="100"
                name="raisedhands"
                value={formData.raisedhands}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300">LMS Resource Hits (0-100)</label>
              <input
                type="number"
                min="0"
                max="100"
                name="VisITedResources"
                value={formData.VisITedResources}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300">Announcements Viewed</label>
              <input
                type="number"
                min="0"
                max="100"
                name="AnnouncementsView"
                value={formData.AnnouncementsView}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300">Discussion Forum Posts</label>
              <input
                type="number"
                min="0"
                max="100"
                name="Discussion"
                value={formData.Discussion}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300">Absenteeism Category</label>
              <select
                name="StudentAbsenceDays"
                value={formData.StudentAbsenceDays}
                onChange={handleChange}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2 text-xs text-white"
              >
                <option value="Under-7">Under 7 Days (Regular)</option>
                <option value="Above-7">Above 7 Days (Chronic)</option>
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 px-6 py-2.5 text-xs font-semibold text-white shadow-xl shadow-indigo-600/30 hover:from-indigo-500 hover:to-indigo-400 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            <span>{loading ? "Running AI Engine & SHAP..." : "Generate Risk Assessment & SHAP"}</span>
          </button>
        </div>
      </form>

      {/* Real-time Prediction Output */}
      {predictionResult && (
        <div className="mt-8 space-y-6 animate-fadeIn">
          {/* Risk Level Hero */}
          <div className="rounded-3xl border border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold text-indigo-400 uppercase tracking-wider">
                  AI Prediction Engine Output
                </span>
                <div className="mt-1 flex items-center gap-3">
                  <h2 className="text-xl font-bold text-white">{predictionResult.risk_level}</h2>
                  <RiskBadge level={predictionResult.risk_level} probability={predictionResult.risk_probability} size="lg" />
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Calculated using multimodal XGBoost classifier trained on 4,424 registrar records and 480 behavioral telemetry logs.
                </p>
              </div>

              <div className="text-right">
                <span className="text-[11px] text-slate-400">Model Dropout Probability</span>
                <div className="text-3xl font-extrabold text-white">
                  {predictionResult.risk_percentage}%
                </div>
              </div>
            </div>
          </div>

          {/* Multimodal Results Split */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <BehavioralRadar behaviorData={predictionResult.behavioral_features} />

            {/* Recommendations */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <h3 className="text-sm font-semibold text-white">Generated Intervention Actions</h3>
              <p className="text-xs text-slate-400">Personalized to student-specific deficiency factors</p>

              <div className="mt-4 space-y-3">
                {predictionResult.recommendations?.student_actions?.map((act, i) => (
                  <div key={i} className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3 text-xs">
                    <div className="flex justify-between font-semibold text-indigo-300">
                      <span>{act.title}</span>
                      <span className="text-[10px] text-slate-400">Priority: {act.priority}</span>
                    </div>
                    <p className="mt-1 text-slate-300">{act.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Real SHAP Waterfall */}
          <ShapWaterfall shapData={predictionResult.shap_explanation} />
        </div>
      )}
    </div>
  );
};
