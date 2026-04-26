import React from "react";

interface DemoControlCenterProps {
  isRunning: boolean;
  presentationMode: boolean;
  onLoadYoutube: () => void;
  onLoadNews: () => void;
  onLoadMarketplace: () => void;
  onRunFullDemo: () => void;
  onTogglePresentationMode: () => void;
}

export function DemoControlCenter({
  isRunning,
  presentationMode,
  onLoadYoutube,
  onLoadNews,
  onLoadMarketplace,
  onRunFullDemo,
  onTogglePresentationMode,
}: DemoControlCenterProps) {
  return (
    <div className="w-full mt-6 bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-gray-900">Demo Control Center</h3>
          <p className="text-sm text-gray-500">Presentation mode shortcuts for judges</p>
        </div>
        <button
          type="button"
          onClick={onTogglePresentationMode}
          className={`px-4 py-2 rounded-lg text-sm font-semibold border transition ${
            presentationMode
              ? "bg-primary text-white border-primary"
              : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
          }`}
        >
          {presentationMode ? "Presentation Mode: ON" : "Presentation Mode: OFF"}
        </button>
      </div>
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button onClick={onLoadYoutube} type="button" className="px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 font-semibold text-sm">
          Load YouTube Sample
        </button>
        <button onClick={onLoadNews} type="button" className="px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 font-semibold text-sm">
          Load News Sample
        </button>
        <button onClick={onLoadMarketplace} type="button" className="px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 font-semibold text-sm">
          Load Marketplace Sample
        </button>
        <button
          onClick={onRunFullDemo}
          type="button"
          disabled={isRunning}
          className="px-4 py-2.5 rounded-xl border border-primary bg-primary text-white hover:bg-primary/90 font-semibold text-sm disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isRunning ? "Running Full Demo..." : "Run Full Demo"}
        </button>
      </div>
    </div>
  );
}
