import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { DatasetProfile, ChartConfig, Insight } from '@data-dash/shared';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import ChartGrid from '../components/ChartGrid';
import InsightsPanel from '../components/InsightsPanel';
import ChartEditorModal from '../components/ChartEditorModal';

export default function Dashboard() {
  const { profileId } = useParams<{ profileId: string }>();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<DatasetProfile | null>(null);
  const [charts, setCharts] = useState<ChartConfig[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [useAI, setUseAI] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingChart, setEditingChart] = useState<ChartConfig | null>(null);

  useEffect(() => {
    if (!profileId) return;
    loadProfile();
    loadSuggestions();
  }, [profileId, useAI]);

  const loadProfile = async () => {
    try {
      const response = await fetch(`/api/profile/${profileId}`);
      if (!response.ok) throw new Error('Failed to load profile');
      const data = await response.json();
      setProfile(data);
    } catch (error) {
      console.error('Failed to load profile:', error);
    }
  };

  const loadSuggestions = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId, useAI }),
      });
      if (!response.ok) throw new Error('Failed to load suggestions');
      const data = await response.json();
      setCharts(data.charts || []);
      setInsights(data.insights || []);
    } catch (error) {
      console.error('Failed to load suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = () => {
    loadSuggestions();
  };

  const handleChartUpdate = (updatedChart: ChartConfig) => {
    setCharts((prev) =>
      prev.map((c) => (c.id === updatedChart.id ? updatedChart : c))
    );
    setEditingChart(null);
  };

  const handleChartRemove = (chartId: string) => {
    setCharts((prev) => prev.filter((c) => c.id !== chartId));
  };

  const handleChartPin = (chartId: string) => {
    setCharts((prev) =>
      prev.map((c) => (c.id === chartId ? { ...c, pinned: !c.pinned } : c))
    );
  };

  const handleExport = async () => {
    try {
      const response = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId, charts }),
      });
      if (!response.ok) throw new Error('Export failed');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dashboard_${profile?.name || 'export'}.zip`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export dashboard');
    }
  };

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-accent-mint border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex">
      <Sidebar
        profile={profile}
        charts={charts}
        useAI={useAI}
        onToggleAI={setUseAI}
        onRegenerate={handleRegenerate}
        onChartSelect={setEditingChart}
      />
      <div className="flex-1 flex flex-col">
        <Topbar
          profile={profile}
          onUploadNew={() => navigate('/')}
          onExport={handleExport}
          onSave={() => {
            // Save to localStorage or backend
            localStorage.setItem(`dashboard_${profileId}`, JSON.stringify({ charts, insights }));
            alert('Dashboard saved!');
          }}
        />
        <div className="flex-1 overflow-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-accent-mint border-t-transparent mx-auto mb-4"></div>
                <p className="text-muted-text">
                  {useAI ? 'Generating AI-powered insights...' : 'Analyzing your data...'}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <ChartGrid
                  charts={charts}
                  onEdit={setEditingChart}
                  onRemove={handleChartRemove}
                  onPin={handleChartPin}
                />
              </div>
              <div className="lg:col-span-1">
                <InsightsPanel insights={insights} />
              </div>
            </div>
          )}
        </div>
      </div>
      {editingChart && profile && (
        <ChartEditorModal
          chart={editingChart}
          profile={profile}
          onSave={handleChartUpdate}
          onClose={() => setEditingChart(null)}
        />
      )}
    </div>
  );
}
