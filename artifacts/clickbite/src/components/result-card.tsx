import React from 'react';
import { motion } from 'framer-motion';
import { AnalysisResult } from '@workspace/api-client-react/src/generated/api.schemas';
import { cn, getVerdictConfig } from '@/lib/utils';
import { Icons } from './ui/icons';
import { ConfidenceMeter } from './ui/confidence-meter';
import { useToast } from '@/hooks/use-toast';
import { getPlatformMeta, getPlatformTitle } from '@/lib/platform';
import { TrustBadgeRiskMeter } from './trust-badge-risk-meter';

interface ResultCardProps {
  result: AnalysisResult;
  onScanAnother: () => void;
}

export function ResultCard({ result, onScanAnother }: ResultCardProps) {
  const { toast } = useToast();
  const config = getVerdictConfig(result.verdict);
  const VerdictIcon = Icons[config.icon as keyof typeof Icons] || Icons.HelpCircle;
  const platform = (result as any).platform;
  const platformMeta = getPlatformMeta(platform);
  const displayTitle = getPlatformTitle(platform, result.videoTitle, (result as any).body);
  const originalTitle = (result.videoTitle || displayTitle || "Original title not available").trim();
  const saferTitleOptions = [
    originalTitle.replace(/!+/g, "").replace(/\b(shocking|unbelievable|secret|must watch|must see)\b/gi, "insightful"),
    `Fact-check: ${originalTitle.replace(/[!?]+/g, "").slice(0, 70)}`,
    `Explained: ${originalTitle.replace(/[!?]+/g, "").slice(0, 70)}`,
  ].filter((item, idx, arr) => item && arr.indexOf(item) === idx).slice(0, 3);

  const exportPayload = {
    generatedAt: new Date().toISOString(),
    verdict: result.verdict,
    confidence: result.confidenceScore,
    platform: (result as any).platform || "unknown",
    title: displayTitle,
    inputUrl: (result as any).inputUrl || "",
    signals: result.signals || [],
    explanation: result.explanation,
  };

  const downloadJsonReport = () => {
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `truthlens-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Report exported", description: "JSON report downloaded successfully." });
  };

  const downloadPdfReport = () => {
    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) {
      toast({ title: "Popup blocked", description: "Please allow popups to export PDF report." });
      return;
    }
    const signalsHtml = (result.signals || []).map((s) => `<li>${s}</li>`).join("");
    printWindow.document.write(`
      <html>
        <head><title>TruthLens Report</title></head>
        <body style="font-family: Arial, sans-serif; padding: 24px;">
          <h1>TruthLens Analysis Report</h1>
          <p><strong>Timestamp:</strong> ${new Date().toLocaleString()}</p>
          <p><strong>Verdict:</strong> ${result.verdict}</p>
          <p><strong>Confidence:</strong> ${result.confidenceScore}%</p>
          <p><strong>Platform:</strong> ${((result as any).platform || "unknown").toString()}</p>
          <p><strong>Title:</strong> ${displayTitle}</p>
          <h3>Detected Signals</h3>
          <ul>${signalsHtml || "<li>None</li>"}</ul>
          <h3>Explanation</h3>
          <p>${result.explanation || "No explanation available."}</p>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    toast({ title: "PDF export opened", description: "Use your print dialog to save as PDF." });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-xl flex flex-col relative"
    >
      {/* Colored left border indicator */}
      <div className={cn("absolute left-0 top-0 bottom-0 w-2", config.bgColor)} />

      <div className="p-8 sm:p-10 pl-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left: Thumbnail & Visuals */}
        <div className="lg:col-span-5 flex flex-col space-y-4">
          <div className="rounded-xl overflow-hidden border border-gray-100 bg-gray-50 aspect-video shadow-sm relative">
            <img 
              src={result.thumbnailUrl} 
              alt={result.videoTitle || ((result as any).platform === 'youtube' ? 'YouTube Thumbnail' : 'Result thumbnail')} 
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {platformMeta.analyzedLabel}
            </p>
            <p className="text-xs text-muted-foreground">
              English interface, multilingual input detection enabled.
            </p>
            <h3 className="text-lg font-bold leading-snug text-foreground">
              {displayTitle}
            </h3>
            {platform && (
              <p className="text-sm text-muted-foreground mt-1">
                <span className="font-semibold text-foreground">{platformMeta.label}</span>
              </p>
            )}
            {result.verdict === 'clickbait' && (
              <p className="text-sm text-muted-foreground">
                This thumbnail uses manipulative tactics to mislead viewers.
              </p>
            )}
            {result.verdict === 'genuine' && (
              <p className="text-sm text-muted-foreground">
                This content appears likely genuine based on available evidence.
              </p>
            )}
            {result.verdict === 'suspicious' && (
              <p className="text-sm text-muted-foreground">
                This result is uncertain or mixed; review the signals before trusting the content.
              </p>
            )}
          </div>

          <ConfidenceMeter score={result.confidenceScore} verdict={result.verdict} />
          <TrustBadgeRiskMeter result={result} />

          <div className="space-y-3">
            <h4 className="font-semibold text-foreground flex items-center gap-2">
              <Icons.Activity className="w-5 h-5 text-gray-400" />
              Analysis Summary
            </h4>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                {result.explanation}
              </p>
            </div>
          </div>

          {result.signals && result.signals.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-semibold text-foreground text-sm">Detected Signals:</h4>
              <div className="flex flex-wrap gap-2">
                {result.signals.map((signal, idx) => (
                  <span 
                    key={idx} 
                    className={cn(
                      "px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200"
                    )}
                  >
                    {signal}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(result as any).suggestions && (result as any).suggestions.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-semibold text-foreground text-sm">Suggestions</h4>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div className="flex flex-col gap-3">
                  {(result as any).suggestions.map((sugg: any, idx: number) => (
                    <div key={idx} className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <p className="text-sm text-gray-800 font-medium">{sugg.type === 'title' ? 'Title suggestion' : 'Suggestion'}</p>
                        <p className="text-sm text-gray-600 mt-1 break-words">{sugg.text}</p>
                      </div>
                      <div className="flex-shrink-0">
                        <button
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(sugg.text);
                              toast({ title: 'Copied', description: 'Suggestion copied to clipboard' });
                            } catch (e) {
                              toast({ title: 'Copy failed', description: 'Could not copy to clipboard' });
                            }
                          }}
                          className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-white border border-gray-200 hover:bg-gray-50 text-sm font-semibold"
                        >
                          Copy
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {result.verdict === "clickbait" && (
            <div className="space-y-3">
              <h4 className="font-semibold text-foreground text-sm">Before vs After Suggestion Interface</h4>
              <div className="rounded-xl border border-gray-200 overflow-hidden">
                <div className="p-3 bg-red-50 border-b border-red-100">
                  <p className="text-xs font-semibold text-red-700 uppercase">Before (Original)</p>
                  <p className="text-sm text-red-900 font-medium mt-1 break-words">{originalTitle}</p>
                </div>
                <div className="p-3 bg-emerald-50">
                  <p className="text-xs font-semibold text-emerald-700 uppercase">After (Safer Alternatives)</p>
                  <div className="mt-2 space-y-2">
                    {saferTitleOptions.map((option, idx) => (
                      <div key={idx} className="flex items-start justify-between gap-3 bg-white rounded-lg border border-emerald-100 p-2.5">
                        <p className="text-sm text-gray-800 flex-1">{option}</p>
                        <button
                          onClick={async () => {
                            await navigator.clipboard.writeText(option);
                            toast({ title: "Copied", description: "Safer title copied to clipboard." });
                          }}
                          className="text-xs font-semibold px-2.5 py-1.5 rounded-md border border-gray-200 hover:bg-gray-50"
                        >
                          Copy
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <h4 className="font-semibold text-foreground text-sm">Why this verdict?</h4>
            <div className="space-y-2">
              <details className="bg-gray-50 rounded-lg border border-gray-200 p-3">
                <summary className="cursor-pointer text-sm font-semibold text-gray-800">Evidence</summary>
                <p className="text-sm text-gray-600 mt-2">
                  {result.signals && result.signals.length > 0 ? result.signals.join("; ") : "No strong direct signal found in extracted content."}
                </p>
              </details>
              <details className="bg-gray-50 rounded-lg border border-gray-200 p-3">
                <summary className="cursor-pointer text-sm font-semibold text-gray-800">Rules Triggered</summary>
                <p className="text-sm text-gray-600 mt-2">{result.explanation || "Rule details unavailable."}</p>
              </details>
              <details className="bg-gray-50 rounded-lg border border-gray-200 p-3">
                <summary className="cursor-pointer text-sm font-semibold text-gray-800">Confidence Reasoning</summary>
                <p className="text-sm text-gray-600 mt-2">
                  Confidence is computed from matched signals and gated to avoid overconfident decisions on weak evidence.
                </p>
              </details>
              <details className="bg-gray-50 rounded-lg border border-gray-200 p-3">
                <summary className="cursor-pointer text-sm font-semibold text-gray-800">Limitations</summary>
                <p className="text-sm text-gray-600 mt-2">
                  Public metadata availability, CORS restrictions, and missing context can reduce certainty for some URLs.
                </p>
              </details>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold text-foreground text-sm">Export Report</h4>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={downloadPdfReport}
                className="px-4 py-2 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 text-sm font-semibold"
              >
                Download PDF Report
              </button>
              <button
                type="button"
                onClick={downloadJsonReport}
                className="px-4 py-2 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 text-sm font-semibold"
              >
                Download JSON Report
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center gap-4">
            {((result as any).platform === 'youtube') ? (
              <a 
                href={`https://youtube.com/watch?v=${result.videoId}`} 
                target="_blank" 
                rel="noreferrer"
                className="w-full sm:w-auto inline-flex justify-center items-center gap-2 px-6 py-3 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-semibold transition-colors"
              >
                Watch on YouTube <Icons.ArrowRight className="w-4 h-4" />
              </a>
            ) : (
              <div className="w-full sm:w-auto inline-flex justify-center items-center gap-2 px-6 py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold border border-gray-200">
                Source: {((result as any).platform || 'Unknown').toString().toUpperCase()}
              </div>
            )}
            <button 
              onClick={onScanAnother}
              className="w-full sm:w-auto inline-flex justify-center items-center px-6 py-3 rounded-xl bg-white hover:bg-gray-50 text-gray-600 font-semibold border border-gray-200 transition-colors"
            >
              {platformMeta.scanAnotherLabel}
            </button>
          </div>

        </div>
      </div>
    </motion.div>
  );
}
