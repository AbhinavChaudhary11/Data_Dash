import React from 'react';
import type { DatasetProfile, ChartConfig } from '@data-dash/shared';

interface SidebarProps {
  profile: DatasetProfile;
  charts: ChartConfig[];
  useAI: boolean;
  onToggleAI: (useAI: boolean) => void;
  onRegenerate: () => void;
  onChartSelect: (chart: ChartConfig) => void;
}

export default function Sidebar({
  profile,
  charts,
  useAI,
  onToggleAI,
  onRegenerate,
  onChartSelect,
}: SidebarProps) {
  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-screen">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{profile.name}</h2>
        <p className="text-sm text-muted-text">
          {profile.rowCount.toLocaleString()} rows · {profile.columns.length} columns
        </p>
      </div>

      <div className="p-6 border-b border-gray-200 space-y-4">
        <div className="flex items-center justify-between">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={useAI}
              onChange={(e) => onToggleAI(e.target.checked)}
              className="w-5 h-5 text-accent-mint rounded focus:ring-accent-mint"
            />
            <span className="text-sm font-medium text-gray-700">AI Suggestions</span>
          </label>
          {useAI && (
            <span
              className="text-xs text-muted-text cursor-help"
              title="AI suggestions use your Gemini key; enable if you want refined insights (may use tokens)."
            >
              ℹ️
            </span>
          )}
        </div>
        <button
          onClick={onRegenerate}
          className="w-full px-4 py-2 bg-accent-mint hover:bg-accent-mint/80 text-white rounded-xl transition-smooth font-medium"
        >
          Regenerate Suggestions
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">
          Suggested Charts ({charts.length})
        </h3>
        <div className="space-y-2">
          {charts.length === 0 ? (
            <p className="text-sm text-muted-text">No charts suggested yet</p>
          ) : (
            charts.map((chart) => (
              <button
                key={chart.id}
                onClick={() => onChartSelect(chart)}
                className="w-full text-left p-3 rounded-xl hover:bg-gray-50 transition-smooth border border-transparent hover:border-accent-lavender group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-xs font-medium text-accent-mint bg-accent-mint/10 px-2 py-0.5 rounded">
                        {chart.type}
                      </span>
                      {chart.pinned && (
                        <span className="text-accent-rose">📌</span>
                      )}
                    </div>
                    <p className="text-sm font-medium text-gray-800 truncate">
                      {chart.title}
                    </p>
                    {chart.description && (
                      <p className="text-xs text-muted-text mt-1 line-clamp-2">
                        {chart.description}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
