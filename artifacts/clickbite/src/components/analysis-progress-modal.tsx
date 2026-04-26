import React from "react";
import { Progress } from "@/components/ui/progress";
import { AnalysisStepId } from "@/hooks/use-detection";
import { cn } from "@/lib/utils";

interface AnalysisProgressModalProps {
  isOpen: boolean;
  progressPercent: number;
  steps: Array<{ id: AnalysisStepId; label: string }>;
  completedSteps: AnalysisStepId[];
  currentStep: AnalysisStepId | null;
}

export function AnalysisProgressModal({
  isOpen,
  progressPercent,
  steps,
  completedSteps,
  currentStep,
}: AnalysisProgressModalProps) {
  if (!isOpen) return null;

  const activeStepLabel = steps.find((s) => s.id === currentStep)?.label || "Preparing analysis";

  return (
    <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl border border-gray-200 shadow-2xl p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">Analysis Progress</p>
        <h3 className="text-xl font-bold text-gray-900 mt-1">{activeStepLabel}</h3>
        <p className="text-sm text-gray-500 mt-1">Executing full clickbait detection pipeline</p>

        <div className="mt-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Completion</span>
            <span className="text-sm font-bold text-gray-800">{progressPercent}%</span>
          </div>
          <Progress value={progressPercent} className="h-2.5" />
        </div>

        <div className="mt-6 space-y-2">
          {steps.map((step) => {
            const done = completedSteps.includes(step.id);
            const active = currentStep === step.id;
            return (
              <div key={step.id} className="flex items-center gap-3">
                <span
                  className={cn(
                    "w-5 h-5 rounded-full border inline-flex items-center justify-center text-[11px] font-bold",
                    done ? "bg-emerald-500 border-emerald-500 text-white" : active ? "bg-primary/20 border-primary text-primary" : "bg-white border-gray-300 text-gray-400",
                  )}
                >
                  {done ? "✓" : "•"}
                </span>
                <span className={cn("text-sm", done ? "text-gray-900 font-semibold" : active ? "text-primary font-semibold" : "text-gray-500")}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
