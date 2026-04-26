import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { AnalysisResult } from '@workspace/api-client-react/src/generated/api.schemas';
import { cn, getVerdictConfig } from '@/lib/utils';
import { Icons } from './ui/icons';
import { getPlatformMeta, getPlatformTitle } from '@/lib/platform';

interface HistorySectionProps {
  history: AnalysisResult[];
  isLoading: boolean;
}

export function HistorySection({ history, isLoading }: HistorySectionProps) {
  if (isLoading) {
    return (
      <div className="w-full mt-24 space-y-6">
        <div className="flex items-center gap-2 pb-4 border-b border-border">
          <Icons.Clock className="w-5 h-5 text-muted-foreground" />
          <h3 className="text-lg font-bold text-muted-foreground">Recently Analyzed</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-64 rounded-xl bg-gray-100 animate-pulse border border-border"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!history || history.length === 0) return null;

  return (
    <div className="w-full mt-24 mb-24 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <div className="flex items-center gap-2">
          <h3 className="text-2xl font-bold text-foreground">Recently Analyzed</h3>
          <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-xs font-semibold text-muted-foreground">
            {history.length}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {history.map((item) => {
          const config = getVerdictConfig(item.verdict);
          const VerdictIcon = Icons[config.icon as keyof typeof Icons] || Icons.HelpCircle;
          const platform = (item as any).platform;
          const platformMeta = getPlatformMeta(platform);
          const displayTitle = getPlatformTitle(platform, item.videoTitle, (item as any).body);
          
          return (
            <div 
              key={item.id} 
              className="bg-white group rounded-xl overflow-hidden border border-gray-200 transition-all duration-200 hover:-translate-y-1 hover:shadow-md flex flex-col h-full cursor-pointer"
            >
              <div className="relative aspect-video overflow-hidden bg-gray-100">
                {item.thumbnailUrl ? (
                  <img 
                    src={item.thumbnailUrl} 
                    alt={displayTitle || "Thumbnail"} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className={cn("w-full h-full flex items-center justify-center text-4xl", platformMeta.placeholderColorClass)}>
                    <span>{platformMeta.icon}</span>
                  </div>
                )}
                <div className={cn(
                  "absolute top-3 left-3 px-2.5 py-1 rounded-md flex items-center gap-1.5 text-xs font-bold shadow-sm bg-white border",
                  config.color,
                  config.borderColor
                )}>
                  <VerdictIcon className="w-3.5 h-3.5" />
                  <span className="uppercase">{item.verdict}</span>
                </div>
              </div>
              
              <div className="p-4 flex flex-col flex-grow">
                <p className="text-sm font-semibold leading-tight text-foreground line-clamp-2 mb-4 flex-grow">
                  {displayTitle}
                </p>
                <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto pt-4 border-t border-gray-100">
                  <span className="font-semibold">{platformMeta.label}</span>
                  <span>{formatDistanceToNow(new Date(item.analyzedAt), { addSuffix: true })}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
