import React from "react";
import { AnalysisStepId } from "@/hooks/use-detection";
import { cn } from "@/lib/utils";

interface ExecutionTimelinePanelProps {
  steps: Array<{ id: AnalysisStepId; label: string }>;
  completedSteps: AnalysisStepId[];
  currentStep: AnalysisStepId | null;
}

export function ExecutionTimelinePanel({
  steps,
  completedSteps,
  currentStep,
}: ExecutionTimelinePanelProps) {
  return (
    <div className="w-full mt-8 bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-gray-900">Execution Timeline</h3>
        <span className="text-xs text-gray-500 font-medium">Live pipeline status</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {steps.map((step, idx) => {
          const done = completedSteps.includes(step.id);
          const active = currentStep === step.id;
          return (
            <div
              key={step.id}
              className={cn(
                "rounded-xl border px-3 py-3 transition-all",
                done ? "border-emerald-200 bg-emerald-50" : "border-gray-200 bg-gray-50",
                active ? "ring-2 ring-primary/30 border-primary/40" : "",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-gray-500">Step {idx + 1}</span>
                <span
                  className={cn(
                    "text-[11px] font-semibold px-2 py-0.5 rounded-full",
                    done ? "bg-emerald-100 text-emerald-700" : active ? "bg-primary/15 text-primary" : "bg-gray-200 text-gray-600",
                  )}
                >
                  {done ? "Completed" : active ? "In Progress" : "Pending"}
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold text-gray-800">{step.label}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
