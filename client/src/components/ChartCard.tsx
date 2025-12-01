import React, { useState } from 'react';
import type { ChartConfig } from '@data-dash/shared';
import ChartRenderer from './ChartRenderer';

interface ChartCardProps {
  chart: ChartConfig;
  onEdit: (chart: ChartConfig) => void;
  onRemove: (chartId: string) => void;
  onPin: (chartId: string) => void;
}

export default function ChartCard({ chart, onEdit, onRemove, onPin }: ChartCardProps) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div className="bg-white rounded-2xl shadow-soft p-6 hover:shadow-medium transition-smooth relative group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-800">{chart.title}</h3>
            {chart.pinned && (
              <span className="text-accent-rose text-sm">📌</span>
            )}
          </div>
          {chart.description && (
            <p className="text-sm text-muted-text">{chart.description}</p>
          )}
        </div>
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-smooth"
          >
            <span className="text-gray-600">⋯</span>
          </button>
          {showMenu && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setShowMenu(false)}
              />
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-medium border border-gray-200 z-20 py-2">
                <button
                  onClick={() => {
                    onEdit(chart);
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm text-gray-700"
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => {
                    onPin(chart.id);
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm text-gray-700"
                >
                  {chart.pinned ? '📌 Unpin' : '📌 Pin'}
                </button>
                <button
                  onClick={() => {
                    onRemove(chart.id);
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm text-red-600"
                >
                  🗑️ Remove
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="h-64">
        <ChartRenderer chart={chart} />
      </div>
    </div>
  );
}
