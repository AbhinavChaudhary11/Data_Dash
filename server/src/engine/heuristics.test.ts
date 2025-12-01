import { describe, it, expect } from 'vitest';
import { generateHeuristicCharts } from './heuristics';
import type { DatasetProfile } from '@data-dash/shared';

describe('heuristics', () => {
  it('should suggest bar chart for categorical + numeric columns', () => {
    const profile: DatasetProfile = {
      id: 'test',
      name: 'Test',
      rowCount: 10,
      createdAt: new Date().toISOString(),
      fingerprint: 'test',
      columns: [
        {
          name: 'category',
          type: 'string',
          sampleValues: ['A', 'B', 'C'],
          hasNulls: false,
          uniqueCount: 3,
        },
        {
          name: 'value',
          type: 'number',
          sampleValues: ['10', '20', '30'],
          hasNulls: false,
          min: 10,
          max: 30,
          mean: 20,
        },
      ],
    };

    const charts = generateHeuristicCharts(profile);
    expect(charts.length).toBeGreaterThan(0);
    expect(charts.some((c) => c.type === 'bar')).toBe(true);
  });

  it('should suggest line chart for date + numeric columns', () => {
    const profile: DatasetProfile = {
      id: 'test',
      name: 'Test',
      rowCount: 10,
      createdAt: new Date().toISOString(),
      fingerprint: 'test',
      columns: [
        {
          name: 'date',
          type: 'date',
          sampleValues: ['2024-01-01', '2024-01-02'],
          hasNulls: false,
        },
        {
          name: 'sales',
          type: 'number',
          sampleValues: ['100', '200'],
          hasNulls: false,
          min: 100,
          max: 200,
          mean: 150,
        },
      ],
    };

    const charts = generateHeuristicCharts(profile);
    expect(charts.length).toBeGreaterThan(0);
    expect(charts.some((c) => c.type === 'line')).toBe(true);
  });

  it('should suggest scatter plot for two numeric columns', () => {
    const profile: DatasetProfile = {
      id: 'test',
      name: 'Test',
      rowCount: 10,
      createdAt: new Date().toISOString(),
      fingerprint: 'test',
      columns: [
        {
          name: 'x',
          type: 'number',
          sampleValues: ['1', '2', '3'],
          hasNulls: false,
          min: 1,
          max: 3,
          mean: 2,
        },
        {
          name: 'y',
          type: 'number',
          sampleValues: ['10', '20', '30'],
          hasNulls: false,
          min: 10,
          max: 30,
          mean: 20,
        },
      ],
    };

    const charts = generateHeuristicCharts(profile);
    expect(charts.length).toBeGreaterThan(0);
    expect(charts.some((c) => c.type === 'scatter')).toBe(true);
  });

  it('should suggest pie chart for small categorical column', () => {
    const profile: DatasetProfile = {
      id: 'test',
      name: 'Test',
      rowCount: 10,
      createdAt: new Date().toISOString(),
      fingerprint: 'test',
      columns: [
        {
          name: 'status',
          type: 'string',
          sampleValues: ['Active', 'Inactive', 'Pending'],
          hasNulls: false,
          uniqueCount: 3,
        },
      ],
    };

    const charts = generateHeuristicCharts(profile);
    expect(charts.length).toBeGreaterThan(0);
    expect(charts.some((c) => c.type === 'pie')).toBe(true);
  });
});

