import { DatasetProfile, ColumnProfile } from '@data-dash/shared';
import { v4 as uuidv4 } from 'uuid';
import {
  inferColumnType,
  calculateStats,
  generateFingerprint,
} from '@data-dash/shared';
import fs from 'fs-extra';
import path from 'path';

const DATA_DIR = path.join(process.env.UPLOAD_DIR || './uploads', 'datasets');

export function createDatasetProfile(
  fileName: string,
  data: any[],
  filePath: string
): DatasetProfile {
  if (!data || data.length === 0) {
    throw new Error('Dataset is empty');
  }

  const columns: ColumnProfile[] = [];
  const columnNames = Object.keys(data[0]);

  // Analyze each column
  for (const colName of columnNames) {
    const values = data.map(row => row[colName]);
    const nonNullValues = values.filter(v => v != null && v !== '');
    const nullCount = values.length - nonNullValues.length;

    const type = inferColumnType(colName, values, nullCount);
    const uniqueCount = new Set(values.map(String)).size;
    
    // Sample values (max 5)
    const sampleValues = Array.from(new Set(values.slice(0, 100)))
      .slice(0, 5)
      .map(v => {
        if (typeof v === 'string' && v.length > 50) {
          return v.substring(0, 50) + '...';
        }
        return v;
      });

    const profile: ColumnProfile = {
      name: colName,
      type,
      uniqueCount,
      nullCount,
      sampleValues,
    };

    // Add stats for numeric columns
    if (type === 'numeric') {
      profile.stats = calculateStats(nonNullValues);
    }

    columns.push(profile);
  }

  // Generate fingerprint
  const tempProfile = {
    columnCount: columns.length,
    rowCount: data.length,
    columns: columns.map(c => ({ name: c.name, type: c.type })),
  };
  const fingerprint = generateFingerprint(tempProfile);

  // Save data to disk
  const datasetId = uuidv4();
  const dataPath = path.join(DATA_DIR, `${datasetId}.json`);
  fs.writeJsonSync(dataPath, data);

  const profile: DatasetProfile = {
    id: datasetId,
    name: fileName.replace(/\.[^/.]+$/, ''), // Remove extension
    rowCount: data.length,
    columnCount: columns.length,
    columns,
    fingerprint,
    createdAt: new Date().toISOString(),
  };

  // Save profile
  const profilePath = path.join(DATA_DIR, `${datasetId}.profile.json`);
  fs.writeJsonSync(profilePath, profile);

  return profile;
}

export function loadDatasetProfile(datasetId: string): DatasetProfile | null {
  const profilePath = path.join(DATA_DIR, `${datasetId}.profile.json`);
  if (!fs.pathExistsSync(profilePath)) {
    return null;
  }
  return fs.readJsonSync(profilePath);
}

export function loadDatasetData(datasetId: string): any[] | null {
  const dataPath = path.join(DATA_DIR, `${datasetId}.json`);
  if (!fs.pathExistsSync(dataPath)) {
    return null;
  }
  return fs.readJsonSync(dataPath);
}

