import { generateHeuristicSuggestions } from '../services/heuristics';
import { DatasetProfile } from '@data-dash/shared';

describe('generateHeuristicSuggestions', () => {
  it('should generate bar chart suggestion for numeric + categorical', () => {
    const profile: DatasetProfile = {
      id: 'test',
      name: 'Test Dataset',
      rowCount: 100,
      columnCount: 2,
      columns: [
        {
          name: 'category',
          type: 'categorical',
          uniqueCount: 5,
          nullCount: 0,
          sampleValues: ['A', 'B', 'C'],
        },
        {
          name: 'value',
          type: 'numeric',
          uniqueCount: 50,
          nullCount: 0,
          sampleValues: [10, 20, 30],
          stats: { min: 0, max: 100, mean: 50, median: 50, stdDev: 25 },
        },
      ],
      fingerprint: 'test-fingerprint',
      createdAt: new Date().toISOString(),
    };

    const result = generateHeuristicSuggestions(profile);

    expect(result.charts.length).toBeGreaterThan(0);
    expect(result.charts[0].config.type).toBe('bar');
    expect(result.insights.length).toBeGreaterThan(0);
  });

  it('should generate line chart for temporal + numeric', () => {
    const profile: DatasetProfile = {
      id: 'test',
      name: 'Test Dataset',
      rowCount: 100,
      columnCount: 2,
      columns: [
        {
          name: 'date',
          type: 'temporal',
          uniqueCount: 100,
          nullCount: 0,
          sampleValues: ['2023-01-01', '2023-01-02'],
        },
        {
          name: 'sales',
          type: 'numeric',
          uniqueCount: 80,
          nullCount: 0,
          sampleValues: [100, 200],
          stats: { min: 0, max: 1000, mean: 500, median: 500, stdDev: 200 },
        },
      ],
      fingerprint: 'test-fingerprint',
      createdAt: new Date().toISOString(),
    };

    const result = generateHeuristicSuggestions(profile);

    const lineChart = result.charts.find(c => c.config.type === 'line');
    expect(lineChart).toBeDefined();
  });
});

