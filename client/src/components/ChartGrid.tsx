import React, { useState } from 'react';
import type { ChartConfig } from '@data-dash/shared';
import ChartCard from './ChartCard';

interface ChartGridProps {
  charts: ChartConfig[];
  onEdit: (chart: ChartConfig) => void;
  onRemove: (chartId: string) => void;
  onPin: (chartId: string) => void;
}

export default function ChartGrid({ charts, onEdit, onRemove, onPin }: ChartGridProps) {
  // Sort: pinned first, then by title
  const sortedCharts = [...charts].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return a.title.localeCompare(b.title);
  });

  if (charts.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-soft p-12 text-center">
        <div className="text-6xl mb-4">📊</div>
        <p className="text-xl text-gray-700 mb-2">No charts yet</p>
        <p className="text-muted-text">Use the sidebar to generate chart suggestions</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sortedCharts.map((chart) => (
          <ChartCard
            key={chart.id}
            chart={chart}
            onEdit={onEdit}
            onRemove={onRemove}
            onPin={onPin}
          />
        ))}
      </div>
    </div>
  );
}
