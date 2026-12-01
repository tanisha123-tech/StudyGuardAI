import React from "react";

export const RiskBadge = ({ level, probability, size = "md" }) => {
  const lvl = String(level || "Low").toLowerCase();
  let bg = "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
  let label = "Low Risk";
  let dotBg = "bg-emerald-500";

  if (lvl.includes("high")) {
    bg = "bg-rose-500/10 text-rose-600 border-rose-500/20";
    label = "High Dropout Risk";
    dotBg = "bg-rose-500";
  } else if (lvl.includes("moderate") || lvl.includes("medium")) {
    bg = "bg-amber-500/10 text-amber-600 border-amber-500/20";
    label = "Moderate Risk";
    dotBg = "bg-amber-500";
  }

  const probText = probability !== undefined ? ` (${Math.round(probability * 100)}%)` : "";

  const sizeClasses = size === "lg" ? "px-3.5 py-1.5 text-sm font-semibold" : "px-2.5 py-1 text-xs font-medium";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border ${bg} ${sizeClasses}`}>
      <span className={`h-2 w-2 rounded-full ${dotBg} animate-pulse`} />
      {label}{probText}
    </span>
  );
};
