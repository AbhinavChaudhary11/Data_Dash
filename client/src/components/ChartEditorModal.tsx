import React, { useState, useEffect } from 'react';
import type { ChartConfig, DatasetProfile } from '@data-dash/shared';
import ChartRenderer from './ChartRenderer';

interface ChartEditorModalProps {
  chart: ChartConfig;
  profile: DatasetProfile;
  onSave: (chart: ChartConfig) => void;
  onClose: () => void;
}

export default function ChartEditorModal({
  chart,
  profile,
  onSave,
  onClose,
}: ChartEditorModalProps) {
  const [editedChart, setEditedChart] = useState<ChartConfig>({ ...chart });

  const chartTypes: ChartConfig['type'][] = ['bar', 'line', 'pie', 'scatter', 'area', 'table'];
  const aggregations: ChartConfig['aggregation'][] = ['sum', 'count', 'avg', 'min', 'max'];

  const stringColumns = profile.columns.filter((c) => c.type === 'string');
  const numericColumns = profile.columns.filter((c) => c.type === 'number');
  const dateColumns = profile.columns.filter((c) => c.type === 'date');

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-medium max-w-6xl w-full max-h-[90vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Edit Chart</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                value={editedChart.title}
                onChange={(e) =>
                  setEditedChart({ ...editedChart, title: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-accent-mint focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={editedChart.description || ''}
                onChange={(e) =>
                  setEditedChart({ ...editedChart, description: e.target.value })
                }
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-accent-mint focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Chart Type
              </label>
              <select
                value={editedChart.type}
                onChange={(e) =>
                  setEditedChart({
                    ...editedChart,
                    type: e.target.value as ChartConfig['type'],
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-accent-mint focus:border-transparent"
              >
                {chartTypes.map((type) => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {editedChart.type !== 'table' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    X-Axis / Category
                  </label>
                  <select
                    value={editedChart.xAxis || ''}
                    onChange={(e) =>
                      setEditedChart({ ...editedChart, xAxis: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-accent-mint focus:border-transparent"
                  >
                    <option value="">Select column...</option>
                    {[...stringColumns, ...dateColumns].map((col) => (
                      <option key={col.name} value={col.name}>
                        {col.name} ({col.type})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Y-Axis / Value
                  </label>
                  <select
                    value={editedChart.yAxis || ''}
                    onChange={(e) =>
                      setEditedChart({ ...editedChart, yAxis: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-accent-mint focus:border-transparent"
                  >
                    <option value="">Select column...</option>
                    {numericColumns.map((col) => (
                      <option key={col.name} value={col.name}>
                        {col.name} ({col.type})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Group By (optional)
                  </label>
                  <select
                    value={editedChart.groupBy || ''}
                    onChange={(e) =>
                      setEditedChart({
                        ...editedChart,
                        groupBy: e.target.value || undefined,
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-accent-mint focus:border-transparent"
                  >
                    <option value="">None</option>
                    {stringColumns.map((col) => (
                      <option key={col.name} value={col.name}>
                        {col.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Aggregation
                  </label>
                  <select
                    value={editedChart.aggregation || 'sum'}
                    onChange={(e) =>
                      setEditedChart({
                        ...editedChart,
                        aggregation: e.target.value as ChartConfig['aggregation'],
                      })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-accent-mint focus:border-transparent"
                  >
                    {aggregations.map((agg) => (
                      <option key={agg} value={agg}>
                        {agg.charAt(0).toUpperCase() + agg.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Preview
            </label>
            <div className="bg-gray-50 rounded-xl p-4 h-[400px] border border-gray-200">
              <ChartRenderer chart={editedChart} />
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-200 flex items-center justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-6 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-smooth font-medium"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(editedChart)}
            className="px-6 py-2 bg-accent-mint hover:bg-accent-mint/80 text-white rounded-xl transition-smooth font-medium"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
