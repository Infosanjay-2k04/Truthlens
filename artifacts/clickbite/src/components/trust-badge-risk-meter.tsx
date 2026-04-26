import React from "react";
import { AnalysisResult } from "@workspace/api-client-react/src/generated/api.schemas";

interface TrustBadgeRiskMeterProps {
  result: AnalysisResult;
}

export function TrustBadgeRiskMeter({ result }: TrustBadgeRiskMeterProps) {
  const score = Math.max(0, Math.min(100, Number(result.confidenceScore) || 0));

  const riskLevel = result.verdict === "clickbait" ? "High Risk" : result.verdict === "suspicious" ? "Moderate Risk" : "Low Risk";
  const statement =
    result.verdict === "clickbait"
      ? "This content likely uses manipulative tactics."
      : result.verdict === "suspicious"
        ? "This content contains mixed or uncertain signals."
        : "This content appears more trustworthy.";

  const meterColor = result.verdict === "clickbait" ? "bg-red-500" : result.verdict === "suspicious" ? "bg-amber-500" : "bg-emerald-500";
  const badgeColor =
    result.verdict === "clickbait"
      ? "bg-red-50 text-red-700 border-red-200"
      : result.verdict === "suspicious"
        ? "bg-amber-50 text-amber-700 border-amber-200"
        : "bg-emerald-50 text-emerald-700 border-emerald-200";

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
      <div className="flex items-center justify-between gap-3 mb-2">
        <p className="text-sm font-semibold text-gray-900">Trust Badge + Risk Meter</p>
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${badgeColor}`}>{riskLevel}</span>
      </div>
      <div className="h-2.5 rounded-full bg-gray-200 overflow-hidden">
        <div className={`h-full ${meterColor} rounded-full`} style={{ width: `${score}%` }} />
      </div>
      <p className="text-xs text-gray-500 mt-2">Confidence score: {score}%</p>
      <p className="text-sm text-gray-700 mt-2">{statement}</p>
    </div>
  );
}
