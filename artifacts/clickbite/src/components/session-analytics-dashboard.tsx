import React, { useMemo } from "react";
import { AnalysisResult } from "@workspace/api-client-react/src/generated/api.schemas";

interface SessionAnalyticsDashboardProps {
  history: AnalysisResult[];
}

export function SessionAnalyticsDashboard({ history }: SessionAnalyticsDashboardProps) {
  const metrics = useMemo(() => {
    const total = history.length;
    if (!total) {
      return {
        total: 0,
        clickbaitPct: 0,
        suspiciousPct: 0,
        avgConfidence: 0,
        platformSplit: [] as Array<{ name: string; count: number; pct: number }>,
      };
    }

    const clickbait = history.filter((x) => x.verdict === "clickbait").length;
    const suspicious = history.filter((x) => x.verdict === "suspicious").length;
    const avgConfidence = Math.round(
      history.reduce((acc, item) => acc + (Number(item.confidenceScore) || 0), 0) / total,
    );

    const map = new Map<string, number>();
    history.forEach((item) => {
      const p = ((item as any).platform || "unknown").toString();
      map.set(p, (map.get(p) || 0) + 1);
    });
    const platformSplit = Array.from(map.entries())
      .map(([name, count]) => ({ name, count, pct: Math.round((count / total) * 100) }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      total,
      clickbaitPct: Math.round((clickbait / total) * 100),
      suspiciousPct: Math.round((suspicious / total) * 100),
      avgConfidence,
      platformSplit,
    };
  }, [history]);

  return (
    <div className="w-full mt-6 bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
      <h3 className="text-base font-bold text-gray-900">Session Analytics Dashboard</h3>
      <p className="text-sm text-gray-500 mt-1">Live metrics for current analysis session</p>

      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
          <p className="text-xs text-gray-500">Total Analyzed</p>
          <p className="text-xl font-bold text-gray-900">{metrics.total}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
          <p className="text-xs text-gray-500">Clickbait %</p>
          <p className="text-xl font-bold text-red-600">{metrics.clickbaitPct}%</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
          <p className="text-xs text-gray-500">Suspicious %</p>
          <p className="text-xl font-bold text-amber-600">{metrics.suspiciousPct}%</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
          <p className="text-xs text-gray-500">Avg Confidence</p>
          <p className="text-xl font-bold text-emerald-600">{metrics.avgConfidence}%</p>
        </div>
      </div>

      <div className="mt-5">
        <p className="text-sm font-semibold text-gray-800 mb-2">Platform Split</p>
        <div className="space-y-2">
          {metrics.platformSplit.length === 0 ? (
            <p className="text-sm text-gray-500">No session data yet.</p>
          ) : (
            metrics.platformSplit.map((item) => (
              <div key={item.name}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="uppercase text-gray-600 font-semibold">{item.name}</span>
                  <span className="text-gray-500">{item.count} ({item.pct}%)</span>
                </div>
                <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
