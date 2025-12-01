// Dataset and Profile Types
export interface DatasetProfile {
  id: string;
  name: string;
  columns: ColumnInfo[];
  rowCount: number;
  createdAt: string;
  fingerprint: string; // For caching
}

export interface ColumnInfo {
  name: string;
  type: 'string' | 'number' | 'date' | 'boolean';
  sampleValues: string[];
  hasNulls: boolean;
  uniqueCount?: number;
  min?: number;
  max?: number;
  mean?: number;
}

// Chart Configuration
export interface ChartConfig {
  id: string;
  title: string;
  description?: string;
  type: 'bar' | 'line' | 'pie' | 'scatter' | 'area' | 'table';
  xAxis?: string;
  yAxis?: string;
  groupBy?: string;
  aggregation?: 'sum' | 'count' | 'avg' | 'min' | 'max';
  filters?: FilterConfig[];
  pinned?: boolean;
}

export interface FilterConfig {
  column: string;
  operator: 'equals' | 'contains' | 'greaterThan' | 'lessThan' | 'between';
  value: string | number | [number, number];
}

// API Request/Response Types
export interface UploadResponse {
  profileId: string;
  profile: DatasetProfile;
}

export interface SuggestionsRequest {
  profileId: string;
  useAI?: boolean;
  sampleSize?: number;
}

export interface SuggestionsResponse {
  charts: ChartConfig[];
  insights: Insight[];
  filters: FilterConfig[];
}

export interface Insight {
  id: string;
  text: string;
  expandedText?: string;
}

export interface ExportRequest {
  profileId: string;
  charts: ChartConfig[];
  sampleSize?: number;
}

// Heuristic Rules
export interface HeuristicRule {
  name: string;
  match: (profile: DatasetProfile) => boolean;
  suggest: (profile: DatasetProfile) => ChartConfig[];
}
