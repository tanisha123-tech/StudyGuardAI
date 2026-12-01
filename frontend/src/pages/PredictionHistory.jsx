import React, { useState, useEffect } from "react";
import { api } from "../api/api";
import { RiskBadge } from "../components/RiskBadge";
import { ShapWaterfall } from "../components/ShapWaterfall";
import { Modal } from "../components/Modal";
import { History, Eye, Search, Sparkles, Filter } from "lucide-react";

export const PredictionHistory = () => {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrediction, setSelectedPrediction] = useState(null);
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await api.getAllPredictions(100);
        setPredictions(data.predictions || []);
      } catch (err) {
        console.error("Failed to load prediction history:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
      </div>
    );
  }

  const filtered = predictions.filter((p) => {
    const nameMatch =
      p.student_name?.toLowerCase().includes(search.toLowerCase()) ||
      p.student_id?.toLowerCase().includes(search.toLowerCase()) ||
      p.prediction_id?.toLowerCase().includes(search.toLowerCase());

    const risk = String(p.risk_level || "").toLowerCase();
    const riskMatch =
      riskFilter === "all" ||
      (riskFilter === "high" && risk.includes("high")) ||
      (riskFilter === "moderate" && (risk.includes("moderate") || risk.includes("medium"))) ||
      (riskFilter === "low" && risk.includes("low"));

    return nameMatch && riskMatch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-white">Immutable Prediction History</h1>
          <p className="mt-1 text-xs text-slate-400">
            DFD 2.8: Permanent audit log of all model predictions, calibrated probabilities, and SHAP factor snapshots
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search history..."
              className="rounded-xl border border-slate-700 bg-slate-950/60 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950/60 py-1.5 px-2.5 text-xs text-slate-300 focus:border-indigo-500 focus:outline-none"
          >
            <option value="all">All Risk Tiers</option>
            <option value="high">High Risk</option>
            <option value="moderate">Moderate Risk</option>
            <option value="low">Low Risk</option>
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-slate-800 bg-slate-950/40 text-[11px] font-semibold text-slate-400">
              <tr>
                <th className="py-3 px-4">Prediction ID</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Risk Level</th>
                <th className="py-3 px-4">Probability</th>
                <th className="py-3 px-4">Model Version</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4 text-right">SHAP Explain</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-500">
                    No prediction records found.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const prob = p.risk_probability || 0;
                  const probPercent = Math.round(prob * 100);

                  return (
                    <tr key={p.id || p.prediction_id} className="hover:bg-slate-800/40 transition">
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                        {p.prediction_id || p.id}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-white">{p.student_name || "Student"}</div>
                        <div className="text-[10px] text-slate-400">{p.student_id}</div>
                      </td>
                      <td className="py-3 px-4">
                        <RiskBadge level={p.risk_level} probability={prob} />
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold">
                        <span className={probPercent >= 50 ? "text-rose-400" : probPercent >= 30 ? "text-amber-400" : "text-emerald-400"}>
                          {probPercent}%
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-400">{p.model_version || "2.0.0-XGBoost"}</td>
                      <td className="py-3 px-4 text-slate-400">{p.timestamp?.replace("T", " ").slice(0, 16)}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => setSelectedPrediction(p)}
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-300 hover:bg-indigo-500/20"
                        >
                          <Eye className="h-3 w-3" />
                          <span>View SHAP</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail SHAP Snapshot Modal */}
      <Modal
        isOpen={!!selectedPrediction}
        onClose={() => setSelectedPrediction(null)}
        title={`Prediction Details: ${selectedPrediction?.student_name} (${selectedPrediction?.student_id})`}
      >
        {selectedPrediction && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-slate-950 p-3 text-xs">
              <div>
                <span className="text-slate-400">Assessed Risk: </span>
                <strong className="text-white">{selectedPrediction.risk_level}</strong>
              </div>
              <div className="font-mono text-base font-bold text-indigo-400">
                {Math.round((selectedPrediction.risk_probability || 0) * 100)}% Probability
              </div>
            </div>

            <ShapWaterfall shapData={selectedPrediction.shap_explanation} />
          </div>
        )}
      </Modal>
    </div>
  );
};
