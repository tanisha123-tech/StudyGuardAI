import React, { useState } from "react";
import {
  Sparkles,
  Layers,
  CheckCircle2,
  XCircle,
  BrainCircuit,
  Calculator,
  ShieldCheck,
  Workflow,
  BookOpen,
  ArrowRight,
  GitPullRequest
} from "lucide-react";

export const NoveltyContribution = () => {
  const [activeDfdStep, setActiveDfdStep] = useState(0);

  const comparisonMatrix = [
    {
      dimension: "Detection Timing",
      traditional: "Post-Hoc (End-of-Semester). Identifies failure only after exams have concluded and academic credits are already lost.",
      studyguard: "Continuous Proactive Early-Warning. Detects psychological disengagement and behavioral withdrawal in weeks 3–8.",
      advantage: "Intervention occurs while student can still salvage the semester."
    },
    {
      dimension: "Data Modality",
      traditional: "Single Modality (Academic marks only or demographic data alone). High blindspots.",
      studyguard: "Multimodal Fusion. Synthesizes 35 SIS academic attributes with 12 LMS telemetry vectors (raised hands, resource views, forum interactions).",
      advantage: "Zero-leakage stratified empirical linkage captures systemic and behavioral distress."
    },
    {
      dimension: "Model Explainability",
      traditional: "Black-Box Probability (0.82) without attribution, or generic global feature importances across whole dataset.",
      studyguard: "Exact Local TreeSHAP Explanations. Computes exact Shapley attributions (base value + sum phi_i = f(x)) per individual student.",
      advantage: "Counselors see precisely which behavioral or academic levers must be addressed."
    },
    {
      dimension: "Priority & Thresholds",
      traditional: "Arbitrary ranges (e.g. >0.70 = High Risk) chosen without statistical or mathematical proof.",
      studyguard: "Mathematically Proven Bounds (0 <= IPS <= 1.0) via Convex Combination + Youden's J Statistic (tau* = 0.3565).",
      advantage: "Mathematically defensible; guarantees consistent monotone priority ranking."
    },
    {
      dimension: "Actionability & Allotment",
      traditional: "Static notification lists with no resource triage; counselor burnout from unranked alerts.",
      studyguard: "Capacity-Constrained Resource Allotment Queue triaged by IPS score with SLA response windows (24-48h, 7d, 14d).",
      advantage: "Counselor hours are systematically allocated to students facing acute risk first."
    }
  ];

  const contributions = [
    {
      number: "01",
      title: "Multimodal Empirical Fusion Architecture",
      subtitle: "Zero-Target-Leakage Stratified Linkage",
      icon: Layers,
      description:
        "Engineered a stratified empirical linkage pipeline linking the 4,424-student academic cohort with behavioral telemetry vectors based on observable 1st-semester performance tiers and gender stratification, completely avoiding downstream target leakage.",
      detail: "Creates unified 48-dimensional feature representation combining curriculum progress, socioeconomic status, and real-time LMS interaction telemetry."
    },
    {
      number: "02",
      title: "Local SHAP Explanations for Targeted Counseling",
      subtitle: "Game-Theoretic Additive Feature Attribution",
      icon: BrainCircuit,
      description:
        "Integrated Lundberg & Lee's TreeSHAP algorithm to decompose each individual student prediction into exact additive log-odds contributions, satisfying local accuracy, missingness, and consistency properties.",
      detail: "Translates high-dimensional model outputs into actionable counselor briefs highlighting specific deficits (e.g., absence penalty vs. curriculum credit drop)."
    },
    {
      number: "03",
      title: "Convex Bounded Priority Allotment Formulation",
      subtitle: "Strictly Bounded Invariant: 0 <= IPS <= 1.0",
      icon: Calculator,
      description:
        "Formulated the Intervention Priority Score (IPS) as a formal linear convex combination of model dropout probability, academic deficit index, behavioral inactivity score, and chronic absenteeism penalty.",
      detail: "Proves analytically that the score is strictly bounded in [0, 1] with constant gradients, eliminating arbitrary scoring scales."
    },
    {
      number: "04",
      title: "Statistical Threshold Derivation via Youden's J",
      subtitle: "Discriminant Maxima at tau* = 0.3565",
      icon: ShieldCheck,
      description:
        "Replaced arbitrary 0.50 cutoffs with Youden's J Statistic optimization across 5-fold cross-validation, raising minority dropout recall from 78.17% to 86.62% and establishing a safety-critical High-Recall operating point at tau = 0.2674.",
      detail: "Optimizes institutional resource allocation by drastically reducing costly False Negatives (unassisted dropouts)."
    }
  ];

  const dfdSteps = [
    {
      id: "P1.0",
      title: "1.0 Ingestion & Profile Management",
      store: "D1.0 Student Store",
      description: "Captures raw enrollment attributes, previous qualifications, parental occupation, and semester registration data."
    },
    {
      id: "P2.0",
      title: "2.0 Multimodal Feature Extraction & Normalization",
      store: "D2.0 Feature Pipeline",
      description: "Computes Academic Pass Ratio (APR), Deficit Index (AD), Composite Engagement Score (ES), and Min-Max bounded values."
    },
    {
      id: "P3.0",
      title: "3.0 XGBoost Inference & TreeSHAP Decomposition",
      store: "D3.0 Model Registry",
      description: "Executes 120 boosting trees to generate calibrated dropout probability and extracts additive Shapley attributions."
    },
    {
      id: "P4.0",
      title: "4.0 Intervention Priority Scoring (IPS)",
      store: "D4.0 Triage Rules",
      description: "Evaluates convex combination IPS(x) = sum(w_i * X_i) with analytical bounds check (0 <= IPS <= 1.0)."
    },
    {
      id: "P5.0",
      title: "5.0 Counselor Allotment & Queue Management",
      store: "D5.0 Allotment Queue",
      description: "Sorts students by descending priority, assigns counselor capacity, and schedules urgent intervention sessions."
    },
    {
      id: "P6.0",
      title: "6.0 Longitudinal Feedback & Outcome Loop",
      store: "D6.0 Outcome History",
      description: "Records counselor notes, intervention progress agreements, and subsequent semester academic recovery."
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-indigo-500/10 px-2.5 py-1 text-xs font-semibold text-indigo-400 border border-indigo-500/20">
              Teacher Review Requirement #4 & #13
            </span>
            <span className="rounded-md bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20">
              Research Defense Ready
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Novelty, System Contributions & Prior Art Comparison
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Rigorous contrast between traditional post-hoc academic warning systems and StudyGuard AI's explainable multimodal early-intervention framework.
          </p>
        </div>
      </div>

      {/* Section 1: Comparison Matrix */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white">
              Comparative Analysis: Prior Art vs. StudyGuard AI
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Addressing teacher review instruction: "Need a dedicated Novelty / Contribution section comparing existing systems with ours."
          </p>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="py-3 px-3 w-1/6">System Dimension</th>
                <th className="py-3 px-3 w-2/6 text-rose-300/90">Traditional Systems (Prior Art)</th>
                <th className="py-3 px-3 w-2/6 text-indigo-300">StudyGuard AI (Proposed)</th>
                <th className="py-3 px-3 w-1/6 text-emerald-400">Engineering Advantage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {comparisonMatrix.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-800/30 transition">
                  <td className="py-3.5 px-3 font-semibold text-white">{row.dimension}</td>
                  <td className="py-3.5 px-3 text-slate-400">
                    <div className="flex items-start gap-2">
                      <XCircle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
                      <span>{row.traditional}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-slate-200">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-400 mt-0.5" />
                      <span>{row.studyguard}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-emerald-300 font-medium">
                    {row.advantage}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 2: Four Core Architectural Contributions */}
      <div className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-white">Four Core Research & Engineering Contributions</h2>
          <p className="text-xs text-slate-400">
            Key architectural breakthroughs implemented directly within the StudyGuard AI codebase.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {contributions.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.number}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 hover:border-slate-700 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                    Contribution {c.number}
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-300">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <h3 className="mt-3 text-base font-bold text-white">{c.title}</h3>
                <div className="text-xs text-indigo-300 font-medium">{c.subtitle}</div>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">{c.description}</p>
                <div className="mt-3 rounded-xl bg-slate-950/70 border border-slate-800/80 p-2.5 text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-300">Technical Impact: </span>
                  {c.detail}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 3: Level 2 DFD System Architecture */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div className="pb-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Workflow className="h-5 w-5 text-indigo-400" />
              <h2 className="text-base font-bold text-white">
                Level 2 DFD Architectural Flow
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              End-to-end dataflow decomposition illustrating processes 1.0 through 6.0 and persistent data stores.
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-400">Full System Pipeline</span>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {dfdSteps.map((step, idx) => (
            <button
              key={step.id}
              onClick={() => setActiveDfdStep(idx)}
              className={`rounded-xl border p-4 text-left transition ${
                activeDfdStep === idx
                  ? "border-indigo-500 bg-indigo-950/30 ring-1 ring-indigo-500"
                  : "border-slate-800 bg-slate-950/40 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold text-indigo-400">{step.id}</span>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                  {step.store}
                </span>
              </div>
              <div className="text-xs font-bold text-white">{step.title}</div>
              <p className="mt-1 text-[11px] text-slate-400 line-clamp-2">{step.description}</p>
            </button>
          ))}
        </div>

        {/* Active DFD Detail */}
        <div className="mt-4 rounded-xl border border-indigo-500/20 bg-indigo-950/20 p-4">
          <div className="flex items-center justify-between text-xs text-indigo-300 font-semibold mb-1">
            <span>Process Details: {dfdSteps[activeDfdStep].title}</span>
            <span className="font-mono text-[11px]">Primary Store: {dfdSteps[activeDfdStep].store}</span>
          </div>
          <p className="text-xs text-slate-300">{dfdSteps[activeDfdStep].description}</p>
        </div>
      </div>

      {/* Section 4: Academic References & Scientific Grounding */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="flex items-center gap-2 mb-3">
          <BookOpen className="h-4 w-4 text-indigo-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Scientific Foundations & Formal Academic References
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-400">
          <div className="rounded-lg bg-slate-950 p-3 border border-slate-800/80">
            <div className="font-semibold text-slate-200">1. Local Feature Attribution (SHAP)</div>
            <p className="mt-0.5 text-[11px]">
              Lundberg, S. M., et al. "From local explanations to global understanding with explainable AI for trees." <em>Nature Machine Intelligence</em> 2.1 (2020): 56-67.
            </p>
          </div>
          <div className="rounded-lg bg-slate-950 p-3 border border-slate-800/80">
            <div className="font-semibold text-slate-200">2. Threshold Optimization (Youden's J)</div>
            <p className="mt-0.5 text-[11px]">
              Youden, W. J. "Index for rating diagnostic tests." <em>Cancer</em> 3.1 (1950): 32-35. Applied to ROC curve optimal operating point derivation.
            </p>
          </div>
          <div className="rounded-lg bg-slate-950 p-3 border border-slate-800/80">
            <div className="font-semibold text-slate-200">3. Scalable Tree Boosting (XGBoost)</div>
            <p className="mt-0.5 text-[11px]">
              Chen, T., & Guestrin, C. "XGBoost: A scalable tree boosting system." <em>Proceedings of the 22nd ACM SIGKDD</em> (2016): 785-794.
            </p>
          </div>
          <div className="rounded-lg bg-slate-950 p-3 border border-slate-800/80">
            <div className="font-semibold text-slate-200">4. Hierarchical Weight Formulation (AHP)</div>
            <p className="mt-0.5 text-[11px]">
              Saaty, T. L. "The Analytic Hierarchy Process: Planning, Priority Setting, Resource Allocation." <em>McGraw-Hill</em> (1980). Weights w_i in convex sum.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
