import React, { useState } from 'react';
import type { Insight } from '@data-dash/shared';

interface InsightsPanelProps {
  insights: Insight[];
}

export default function InsightsPanel({ insights }: InsightsPanelProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggleExpanded = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  if (insights.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-soft p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Insights</h3>
        <p className="text-sm text-muted-text">No insights available yet</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-soft p-6 sticky top-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Insights</h3>
      <div className="space-y-3">
        {insights.map((insight) => (
          <div
            key={insight.id}
            className="p-4 bg-gradient-to-br from-pastel-pink/50 to-pastel-mint/50 rounded-xl border border-gray-100"
          >
            <p className="text-sm text-gray-700 mb-2">{insight.text}</p>
            {insight.expandedText && (
              <div>
                {expanded.has(insight.id) ? (
                  <div>
                    <p className="text-sm text-muted-text mb-2">{insight.expandedText}</p>
                    <button
                      onClick={() => toggleExpanded(insight.id)}
                      className="text-xs text-accent-mint hover:text-accent-mint/80 font-medium"
                    >
                      Show less
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => toggleExpanded(insight.id)}
                    className="text-xs text-accent-mint hover:text-accent-mint/80 font-medium"
                  >
                    Explain more →
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
