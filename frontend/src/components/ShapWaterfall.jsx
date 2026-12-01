import React, { useState } from "react";
import { ArrowUpRight, ArrowDownRight, Layers, GraduationCap, Activity } from "lucide-react";

export const ShapWaterfall = ({ shapData }) => {
  const [filterCategory, setFilterCategory] = useState("all");

  if (!shapData) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 text-center text-xs text-slate-400">
        No SHAP attribution data available.
      </div>
    );
  }

  const {
    risk_increasing_factors = [],
    risk_reducing_factors = [],
    academic_factors = [],
    behavioral_factors = [],
    narrative_explanation = ""
  } = shapData;

  const getFilteredFactors = () => {
    if (filterCategory === "academic") return academic_factors;
    if (filterCategory === "behavioral") return behavioral_factors;
    return [...risk_increasing_factors, ...risk_reducing_factors].slice(0, 10);
  };

  const displayFactors = getFilteredFactors();

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-400">
              <Layers className="h-3.5 w-3.5" />
            </span>
            <h3 className="text-sm font-semibold text-white">SHAP Explainable AI Attribution</h3>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Real mathematical feature attributions from XGBoost TreeExplainer
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center rounded-xl border border-slate-800 bg-slate-950/60 p-1 text-xs">
          <button
            onClick={() => setFilterCategory("all")}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
              filterCategory === "all" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            All Factors
          </button>
          <button
            onClick={() => setFilterCategory("academic")}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
              filterCategory === "academic" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <GraduationCap className="h-3 w-3" />
            Academic
          </button>
          <button
            onClick={() => setFilterCategory("behavioral")}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
              filterCategory === "behavioral" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Activity className="h-3 w-3" />
            Behavioral
          </button>
        </div>
      </div>

      {/* Narrative block */}
      {narrative_explanation && (
        <div className="my-4 rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-3.5 text-xs text-indigo-200">
          <span className="font-semibold text-indigo-400">Model Narrative: </span>
          {narrative_explanation}
        </div>
      )}

      {/* Factor Bars */}
      <div className="space-y-3 pt-2">
        {displayFactors.map((item, idx) => {
          const isRiskInc = item.shap_value > 0;
          const maxShap = 2.0; // scale benchmark
          const barWidthPercent = Math.min(100, Math.max(8, (Math.abs(item.shap_value) / maxShap) * 100));

          return (
            <div key={idx} className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-3">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md text-[10px] ${
                      isRiskInc ? "bg-rose-500/20 text-rose-400" : "bg-emerald-500/20 text-emerald-400"
                    }`}
                  >
                    {isRiskInc ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  </span>
                  <span className="font-medium text-slate-200">{item.display_name}</span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.2 text-[10px] text-slate-400">
                    {item.category}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-right">
                  <span className="text-[11px] text-slate-400">
                    Value: <strong className="text-slate-200">{item.actual_value}</strong>
                  </span>
                  <span
                    className={`font-mono text-xs font-semibold ${
                      isRiskInc ? "text-rose-400" : "text-emerald-400"
                    }`}
                  >
                    {item.shap_value > 0 ? `+${item.shap_value}` : item.shap_value}
                  </span>
                </div>
              </div>

              {/* Graphical Bar */}
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isRiskInc ? "bg-gradient-to-r from-rose-500 to-amber-500" : "bg-gradient-to-r from-teal-500 to-emerald-400"
                  }`}
                  style={{ width: `${barWidthPercent}%` }}
                />
              </div>

              <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                <span>{isRiskInc ? "Pushes prediction toward Dropout" : "Reduces Dropout Risk (Protective)"}</span>
                <span>Impact: {item.impact}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
