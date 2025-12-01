import { parse as parseCSV } from 'csv-parse/sync';
import * as XLSX from 'xlsx';
import type { ColumnInfo, DatasetProfile } from '@data-dash/shared';
import { createHash } from 'crypto';

export async function parseFile(buffer: Buffer, filename: string, mimeType: string): Promise<DatasetProfile> {
  let rows: Record<string, any>[];
  
  if (mimeType === 'text/csv' || filename.endsWith('.csv')) {
    rows = parseCSV(buffer.toString('utf-8'), {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });
  } else if (
    mimeType.includes('spreadsheet') ||
    mimeType.includes('excel') ||
    filename.endsWith('.xlsx') ||
    filename.endsWith('.xls')
  ) {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    rows = XLSX.utils.sheet_to_json(worksheet);
  } else {
    throw new Error('Unsupported file type. Please upload a CSV or Excel file.');
  }

  if (rows.length === 0) {
    throw new Error('File is empty or could not be parsed.');
  }

  const columns = inferSchema(rows);
  const fingerprint = createFingerprint(buffer, filename);
  
  return {
    id: generateId(),
    name: filename.replace(/\.[^/.]+$/, ''),
    columns,
    rowCount: rows.length,
    createdAt: new Date().toISOString(),
    fingerprint,
  };
}

function inferSchema(rows: Record<string, any>[]): ColumnInfo[] {
  if (rows.length === 0) return [];
  
  const columnNames = Object.keys(rows[0]);
  const columns: ColumnInfo[] = [];
  
  // Sample up to 100 rows for inference
  const sampleSize = Math.min(100, rows.length);
  const sample = rows.slice(0, sampleSize);
  
  for (const colName of columnNames) {
    const values = sample
      .map(row => row[colName])
      .filter(val => val !== null && val !== undefined && val !== '');
    
    const type = inferColumnType(values);
    const numericValues = values.filter(v => typeof v === 'number' || !isNaN(Number(v))).map(Number);
    
    const colInfo: ColumnInfo = {
      name: colName,
      type,
      sampleValues: Array.from(new Set(values.map(String).slice(0, 5))),
      hasNulls: values.length < sample.length,
    };
    
    if (type === 'number') {
      colInfo.min = Math.min(...numericValues);
      colInfo.max = Math.max(...numericValues);
      colInfo.mean = numericValues.reduce((a, b) => a + b, 0) / numericValues.length;
    } else if (type === 'string') {
      colInfo.uniqueCount = new Set(values.map(String)).size;
    }
    
    columns.push(colInfo);
  }
  
  return columns;
}

function inferColumnType(values: any[]): 'string' | 'number' | 'date' | 'boolean' {
  if (values.length === 0) return 'string';
  
  let numberCount = 0;
  let dateCount = 0;
  let booleanCount = 0;
  
  for (const val of values.slice(0, 20)) {
    const str = String(val).trim();
    
    // Check for dates (common formats)
    if (/^\d{4}[-\/]\d{2}[-\/]\d{2}/.test(str) || 
        /^\d{2}[-\/]\d{2}[-\/]\d{4}/.test(str) ||
        new Date(str).toString() !== 'Invalid Date') {
      dateCount++;
    }
    
    // Check for booleans
    if (str.toLowerCase() === 'true' || str.toLowerCase() === 'false' ||
        str === '1' || str === '0' || str === 'yes' || str === 'no') {
      booleanCount++;
    }
    
    // Check for numbers
    if (!isNaN(Number(str)) && str !== '' && !isNaN(parseFloat(str))) {
      numberCount++;
    }
  }
  
  const threshold = Math.min(10, values.length) * 0.7;
  
  if (dateCount >= threshold) return 'date';
  if (booleanCount >= threshold) return 'boolean';
  if (numberCount >= threshold) return 'number';
  
  return 'string';
}

function createFingerprint(buffer: Buffer, filename: string): string {
  const hash = createHash('sha256');
  hash.update(buffer);
  hash.update(filename);
  return hash.digest('hex');
}

function generateId(): string {
  return `profile_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

