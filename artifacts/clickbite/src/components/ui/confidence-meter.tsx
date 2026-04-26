import React from 'react';
import { motion } from 'framer-motion';
import { cn, getVerdictConfig } from '@/lib/utils';

interface ConfidenceMeterProps {
  score: number;
  verdict: string;
  className?: string;
}

export function ConfidenceMeter({ score, verdict, className }: ConfidenceMeterProps) {
  const config = getVerdictConfig(verdict);
  
  return (
    <div className={cn("flex flex-col gap-3 w-full", className)}>
      <div className="flex justify-between items-center">
        <span className="text-sm font-semibold text-foreground uppercase tracking-wide">Confidence Score</span>
        <span className={cn("text-xl font-bold leading-none", config.color)}>
          {Math.round(score)}%
        </span>
      </div>
      
      <div className="relative h-4 w-full bg-gray-100 rounded-full overflow-hidden shadow-inner">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={cn("h-full rounded-full", config.bgColor)}
        />
      </div>
    </div>
  );
}
