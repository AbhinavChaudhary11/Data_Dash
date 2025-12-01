import React from 'react';
import type { DatasetProfile } from '@data-dash/shared';

interface TopbarProps {
  profile: DatasetProfile;
  onUploadNew: () => void;
  onExport: () => void;
  onSave: () => void;
}

export default function Topbar({ profile, onUploadNew, onExport, onSave }: TopbarProps) {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <h1 className="text-xl font-semibold text-gray-800">Dashboard</h1>
      </div>
      <div className="flex items-center space-x-3">
        <button
          onClick={onUploadNew}
          className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-smooth font-medium"
        >
          Upload New Dataset
        </button>
        <button
          onClick={onExport}
          className="px-4 py-2 bg-accent-lavender hover:bg-accent-lavender/80 text-white rounded-xl transition-smooth font-medium"
          title="Download a ready-to-run project of this dashboard."
        >
          Export Code
        </button>
        <button
          onClick={onSave}
          className="px-4 py-2 bg-accent-mint hover:bg-accent-mint/80 text-white rounded-xl transition-smooth font-medium"
        >
          Save Dashboard
        </button>
      </div>
    </div>
  );
}
