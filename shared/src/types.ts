export type ColumnType = 'numeric' | 'categorical' | 'temporal' | 'boolean' | 'text';

export interface ColumnProfile {
  name: string;
  type: ColumnType;
  uniqueCount: number;
  nullCount: number;
  sampleValues: any[];
  stats?: {
    min?: number;
    max?: number;
    mean?: number;
    median?: number;
    stdDev?: number;
  };
}

export interface DatasetProfile {
  id: string;
  name: string;
  rowCount: number;
  columnCount: number;
  columns: ColumnProfile[];
  fingerprint: string; // Hash for caching
  createdAt: string;
}

export type ChartType = 
  | 'bar'
  | 'line'
  | 'pie'
  | 'scatter'
  | 'area'
  | 'table'
  | 'heatmap';

export type Aggregation = 
  | 'count'
  | 'sum'
  | 'avg'
  | 'min'
  | 'max'
  | 'none';

export interface ChartConfig {
  id: string;
  type: ChartType;
  title: string;
  description?: string;
  xAxis?: string;
  yAxis?: string;
  groupBy?: string;
  aggregation?: Aggregation;
  filters?: FilterConfig[];
  pinned?: boolean;
}

export interface FilterConfig {
  column: string;
  operator: 'equals' | 'contains' | 'greaterThan' | 'lessThan' | 'between';
  value: any;
}

export interface ChartSuggestion {
  config: ChartConfig;
  confidence: number;
  reasoning?: string;
}

export interface Insight {
  id: string;
  text: string;
  expanded?: string;
  chartIds?: string[];
}

export interface DashboardState {
  datasetId: string;
  datasetName: string;
  charts: ChartConfig[];
  insights: Insight[];
  aiEnabled: boolean;
}

export interface AIRecommendations {
  charts: ChartSuggestion[];
  insights: Insight[];
  filters?: FilterConfig[];
}

export interface ExportRequest {
  charts: ChartConfig[];
  datasetId: string;
}

export interface ExportResponse {
  zipPath: string;
  downloadUrl: string;
}

