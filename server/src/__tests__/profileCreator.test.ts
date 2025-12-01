import { createDatasetProfile } from '../services/profileCreator';
import fs from 'fs-extra';
import path from 'path';
import os from 'os';

describe('profileCreator', () => {
  let tempDir: string;

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'data-dash-profile-test-'));
    process.env.UPLOAD_DIR = tempDir;
  });

  afterEach(() => {
    fs.removeSync(tempDir);
    delete process.env.UPLOAD_DIR;
  });

  it('should create profile from data', () => {
    const data = [
      { name: 'John', age: 30, city: 'NYC' },
      { name: 'Jane', age: 25, city: 'SF' },
      { name: 'Bob', age: 35, city: 'NYC' },
    ];

    const profile = createDatasetProfile('test.csv', data, '/fake/path');

    expect(profile).toBeDefined();
    expect(profile.name).toBe('test');
    expect(profile.rowCount).toBe(3);
    expect(profile.columnCount).toBe(3);
    expect(profile.columns).toHaveLength(3);
    expect(profile.columns[0].name).toBe('name');
    expect(profile.columns[1].name).toBe('age');
  });

  it('should throw error for empty data', () => {
    expect(() => {
      createDatasetProfile('test.csv', [], '/fake/path');
    }).toThrow('Dataset is empty');
  });
});

