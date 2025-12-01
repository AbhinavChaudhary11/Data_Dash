import { parseFile } from '../services/fileParser';
import fs from 'fs-extra';
import path from 'path';
import os from 'os';

describe('fileParser', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'data-dash-test-'));
  });

  afterEach(() => {
    fs.removeSync(tempDir);
  });

  it('should parse CSV file', async () => {
    const csvContent = `name,age,city
John,30,New York
Jane,25,San Francisco`;
    
    const csvPath = path.join(tempDir, 'test.csv');
    fs.writeFileSync(csvPath, csvContent);

    const result = await parseFile(csvPath);

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ name: 'John', age: '30', city: 'New York' });
    expect(result[1]).toEqual({ name: 'Jane', age: '25', city: 'San Francisco' });
  });

  it('should throw error for unsupported file type', async () => {
    const filePath = path.join(tempDir, 'test.txt');
    fs.writeFileSync(filePath, 'test content');

    await expect(parseFile(filePath)).rejects.toThrow('Unsupported file type');
  });
});

