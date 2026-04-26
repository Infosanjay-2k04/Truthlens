import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getVerdictConfig(verdict: "clickbait" | "genuine" | "suspicious" | string) {
  switch (verdict.toLowerCase()) {
    case "clickbait":
      return {
        color: "text-destructive",
        bgColor: "bg-destructive",
        bgSubtle: "bg-destructive/10",
        borderColor: "border-destructive/50",
        glowText: "text-glow-red",
        glowBox: "box-glow-red",
        label: "CLICKBAIT DETECTED",
        icon: "ShieldAlert"
      };
    case "suspicious":
      return {
        color: "text-warning",
        bgColor: "bg-warning",
        bgSubtle: "bg-warning/10",
        borderColor: "border-warning/50",
        glowText: "text-glow-orange",
        glowBox: "box-glow-orange",
        label: "SUSPICIOUS",
        icon: "AlertTriangle"
      };
    case "genuine":
      return {
        color: "text-success",
        bgColor: "bg-success",
        bgSubtle: "bg-success/10",
        borderColor: "border-success/50",
        glowText: "text-glow-green",
        glowBox: "box-glow-green",
        label: "GENUINE",
        icon: "ShieldCheck"
      };
    default:
      return {
        color: "text-muted-foreground",
        bgColor: "bg-muted",
        bgSubtle: "bg-muted/10",
        borderColor: "border-border",
        glowText: "",
        glowBox: "",
        label: "UNKNOWN",
        icon: "HelpCircle"
      };
  }
}
