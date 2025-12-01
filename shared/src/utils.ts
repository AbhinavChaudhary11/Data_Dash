import { ColumnType, ColumnProfile } from './types';
import { createHash } from 'crypto';

/**
 * Infer column type from sample values
 */
export function inferColumnType(
  name: string,
  values: any[],
  nullCount: number
): ColumnType {
  const nonNullValues = values.filter(v => v != null);
  
  if (nonNullValues.length === 0) return 'text';

  // Check for boolean
  const boolCount = nonNullValues.filter(v => 
    v === true || v === false || 
    v === 'true' || v === 'false' ||
    v === 'TRUE' || v === 'FALSE'
  ).length;
  if (boolCount / nonNullValues.length > 0.8) {
    return 'boolean';
  }

  // Check for numeric
  const numericCount = nonNullValues.filter(v => 
    !isNaN(Number(v)) && v !== ''
  ).length;
  if (numericCount / nonNullValues.length > 0.7) {
    return 'numeric';
  }

  // Check for temporal (dates)
  const dateCount = nonNullValues.filter(v => {
    if (typeof v === 'string') {
      return !isNaN(Date.parse(v)) || /^\d{4}-\d{2}-\d{2}/.test(v);
    }
    return v instanceof Date;
  }).length;
  if (dateCount / nonNullValues.length > 0.5) {
    return 'temporal';
  }

  // Check for categorical (low cardinality)
  const uniqueValues = new Set(nonNullValues.map(String)).size;
  const ratio = uniqueValues / nonNullValues.length;
  if (ratio < 0.5 && uniqueValues < 50) {
    return 'categorical';
  }

  return 'text';
}

/**
 * Calculate statistics for numeric columns
 */
export function calculateStats(values: any[]): {
  min?: number;
  max?: number;
  mean?: number;
  median?: number;
  stdDev?: number;
} {
  const numbers = values
    .filter(v => v != null && !isNaN(Number(v)))
    .map(v => Number(v))
    .sort((a, b) => a - b);

  if (numbers.length === 0) return {};

  const min = numbers[0];
  const max = numbers[numbers.length - 1];
  const mean = numbers.reduce((a, b) => a + b, 0) / numbers.length;
  const median = numbers.length % 2 === 0
    ? (numbers[numbers.length / 2 - 1] + numbers[numbers.length / 2]) / 2
    : numbers[Math.floor(numbers.length / 2)];

  const variance = numbers.reduce((acc, n) => acc + Math.pow(n - mean, 2), 0) / numbers.length;
  const stdDev = Math.sqrt(variance);

  return { min, max, mean, median, stdDev };
}

/**
 * Generate fingerprint for dataset caching
 */
export function generateFingerprint(profile: {
  columnCount: number;
  rowCount: number;
  columns: Array<{ name: string; type: string }>;
}): string {
  if (!createHash) {
    throw new Error('generateFingerprint requires Node.js crypto module');
  }
  const data = JSON.stringify({
    cols: profile.columns.map(c => ({ n: c.name, t: c.type })),
    rows: profile.rowCount,
  });
  return createHash('sha256').update(data).digest('hex').substring(0, 16);
}

/**
 * Sample data strategically for AI requests
 */
export function sampleData(
  data: any[],
  maxRows: number = 100,
  maxCols: number = 10
): any[] {
  if (data.length <= maxRows) {
    return data.map(row => {
      const entries = Object.entries(row).slice(0, maxCols);
      return Object.fromEntries(entries);
    });
  }

  // Stratified sampling: take from beginning, middle, and end
  const step = Math.floor(data.length / maxRows);
  const sampled: any[] = [];
  
  for (let i = 0; i < data.length && sampled.length < maxRows; i += step) {
    const row = data[i];
    const entries = Object.entries(row).slice(0, maxCols);
    sampled.push(Object.fromEntries(entries));
  }

  return sampled;
}

/**
 * Alias column names to reduce token usage
 */
export function aliasColumns(columns: string[]): Map<string, string> {
  const aliases = new Map<string, string>();
  columns.forEach((col, idx) => {
    aliases.set(col, `C${idx + 1}`);
  });
  return aliases;
}

/**
 * Apply aliases to data
 */
export function applyAliases(data: any[], aliases: Map<string, string>): any[] {
  return data.map(row => {
    const aliased: any = {};
    aliases.forEach((alias, original) => {
      aliased[alias] = row[original];
    });
    return aliased;
  });
}

