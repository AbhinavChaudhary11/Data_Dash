import { describe, it, expect } from 'vitest';
import { parseFile } from './parseFile';

describe('parseFile', () => {
  it('should parse a simple CSV file', async () => {
    const csv = `name,age,score
Alice,25,85
Bob,30,92
Charlie,28,78`;

    const buffer = Buffer.from(csv, 'utf-8');
    const profile = await parseFile(buffer, 'test.csv', 'text/csv');

    expect(profile.name).toBe('test');
    expect(profile.rowCount).toBe(3);
    expect(profile.columns).toHaveLength(3);
    expect(profile.columns[0].name).toBe('name');
    expect(profile.columns[1].name).toBe('age');
    expect(profile.columns[1].type).toBe('number');
    expect(profile.columns[2].name).toBe('score');
    expect(profile.columns[2].type).toBe('number');
  });

  it('should infer number types correctly', async () => {
    const csv = `value
10
20
30`;

    const buffer = Buffer.from(csv, 'utf-8');
    const profile = await parseFile(buffer, 'numbers.csv', 'text/csv');

    expect(profile.columns[0].type).toBe('number');
    expect(profile.columns[0].min).toBe(10);
    expect(profile.columns[0].max).toBe(30);
    expect(profile.columns[0].mean).toBe(20);
  });

  it('should handle empty files gracefully', async () => {
    const csv = `name,age`;

    const buffer = Buffer.from(csv, 'utf-8');
    
    await expect(parseFile(buffer, 'empty.csv', 'text/csv')).rejects.toThrow();
  });
});

