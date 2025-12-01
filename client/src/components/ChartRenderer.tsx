import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { ChartConfig } from '@data-dash/shared';

interface ChartRendererProps {
  chart: ChartConfig;
}

const COLORS = ['#A2D5C6', '#FFD6E0', '#C7D2FE', '#F4D03F', '#85C1E2', '#D7BDE2'];

export default function ChartRenderer({ chart }: ChartRendererProps) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [chart]);

  const loadData = async () => {
    // For demo purposes, generate mock data based on chart config
    // In production, this would fetch from the API with proper aggregation
    const mockData = generateMockData(chart);
    setData(mockData);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-accent-mint border-t-transparent"></div>
      </div>
    );
  }

  switch (chart.type) {
    case 'bar':
      return (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey={chart.xAxis} stroke="#6B7280" />
            <YAxis stroke="#6B7280" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
              }}
            />
            <Legend />
            <Bar dataKey={chart.yAxis} fill={COLORS[0]} radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      );

    case 'line':
      return (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey={chart.xAxis} stroke="#6B7280" />
            <YAxis stroke="#6B7280" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey={chart.yAxis}
              stroke={COLORS[1]}
              strokeWidth={2}
              dot={{ fill: COLORS[1], r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      );

    case 'pie':
      return (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey={chart.yAxis || 'value'}
              nameKey={chart.xAxis}
              cx="50%"
              cy="50%"
              outerRadius={80}
              label
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
              }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      );

    case 'scatter':
      return (
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey={chart.xAxis} stroke="#6B7280" />
            <YAxis dataKey={chart.yAxis} stroke="#6B7280" />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
              }}
            />
            <Scatter dataKey={chart.yAxis} fill={COLORS[2]} />
          </ScatterChart>
        </ResponsiveContainer>
      );

    case 'area':
      return (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey={chart.xAxis} stroke="#6B7280" />
            <YAxis stroke="#6B7280" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
              }}
            />
            <Legend />
            <Area
              type="monotone"
              dataKey={chart.yAxis}
              stroke={COLORS[3]}
              fill={COLORS[3]}
              fillOpacity={0.6}
            />
          </AreaChart>
        </ResponsiveContainer>
      );

    case 'table':
      return (
        <div className="overflow-auto h-full">
          <table className="min-w-full">
            <thead>
              <tr className="border-b border-gray-200">
                {data.length > 0 &&
                  Object.keys(data[0]).map((key) => (
                    <th
                      key={key}
                      className="px-4 py-2 text-left text-sm font-semibold text-gray-700"
                    >
                      {key}
                    </th>
                  ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, idx) => (
                <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                  {Object.values(row).map((val: any, valIdx) => (
                    <td key={valIdx} className="px-4 py-2 text-sm text-gray-600">
                      {String(val)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    default:
      return <div className="text-center text-muted-text">Unsupported chart type</div>;
  }
}

function generateMockData(chart: ChartConfig): any[] {
  const data = [];
  const count = chart.type === 'pie' ? Math.min(8, 8) : 10;

  for (let i = 0; i < count; i++) {
    const item: any = {};
    if (chart.xAxis) {
      if (chart.type === 'pie') {
        item[chart.xAxis] = `Category ${i + 1}`;
      } else {
        item[chart.xAxis] = `Value ${i + 1}`;
      }
    }
    if (chart.yAxis) {
      item[chart.yAxis] = Math.floor(Math.random() * 100) + 10;
    }
    data.push(item);
  }

  return data;
}

