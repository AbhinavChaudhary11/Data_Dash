import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { join } from 'path';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { parseFile } from './utils/parseFile.js';
import { generateHeuristicCharts } from './engine/heuristics.js';
import { getAIRecommendations } from './engine/gemini.js';
import { generateExportZip } from './export/generator.js';
import type { ChartConfig, DatasetProfile, SuggestionsRequest, ExportRequest } from '@data-dash/shared';

const app = express();
app.use(cors());
app.use(express.json());

// Ensure uploads directory exists
const uploadsDir = join(process.cwd(), 'uploads');
if (!existsSync(uploadsDir)) {
  mkdirSync(uploadsDir, { recursive: true });
}

// Storage for profiles and data (in production, use a database)
const profiles = new Map<string, DatasetProfile>();
const datasets = new Map<string, Record<string, any>[]>();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'text/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];
    const allowedExtensions = ['.csv', '.xlsx', '.xls'];
    const ext = file.originalname.substring(file.originalname.lastIndexOf('.'));
    
    if (allowedTypes.includes(file.mimetype) || allowedExtensions.includes(ext.toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only CSV and Excel files are allowed.'));
    }
  },
});

// Upload endpoint
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const profile = await parseFile(
      req.file.buffer,
      req.file.originalname,
      req.file.mimetype
    );

    // Store profile
    profiles.set(profile.id, profile);

    // Parse and store actual data
    let rows: Record<string, any>[];
    if (req.file.originalname.endsWith('.csv')) {
      const { parse } = await import('csv-parse/sync');
      rows = parse(req.file.buffer.toString('utf-8'), {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
    } else {
      const XLSX = await import('xlsx');
      const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      rows = XLSX.utils.sheet_to_json(worksheet);
    }

    datasets.set(profile.id, rows);

    res.json({
      profileId: profile.id,
      profile,
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    res.status(400).json({ error: error.message || 'Failed to parse file' });
  }
});

// Get profile
app.get('/api/profile/:id', (req, res) => {
  const profile = profiles.get(req.params.id);
  if (!profile) {
    return res.status(404).json({ error: 'Profile not found' });
  }
  res.json(profile);
});

// Get dataset sample
app.get('/api/data/:id', (req, res) => {
  const data = datasets.get(req.params.id);
  if (!data) {
    return res.status(404).json({ error: 'Dataset not found' });
  }

  const limit = parseInt(req.query.limit as string) || 100;
  res.json(data.slice(0, limit));
});

// Get suggestions
app.post('/api/suggestions', async (req, res) => {
  try {
    const { profileId, useAI = false, sampleSize = 10 }: SuggestionsRequest = req.body;
    
    const profile = profiles.get(profileId);
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    const data = datasets.get(profileId);
    if (!data) {
      return res.status(404).json({ error: 'Dataset not found' });
    }

    const sample = data.slice(0, Math.min(sampleSize, data.length));
    const apiKey = process.env.GEMINI_API_KEY;

    let charts: ChartConfig[];
    let insights;
    let filters;

    if (useAI && apiKey) {
      const result = await getAIRecommendations(profile, sample, {
        apiKey,
        useCache: true,
      });
      charts = result.charts;
      insights = result.insights;
      filters = result.filters;
    } else {
      charts = generateHeuristicCharts(profile);
      // Generate basic insights
      const numericCols = profile.columns.filter(c => c.type === 'number');
      const stringCols = profile.columns.filter(c => c.type === 'string');
      insights = [
        numericCols.length > 0 && {
          id: 'insight_1',
          text: `${numericCols[0].name} ranges from ${numericCols[0].min} to ${numericCols[0].max}`,
        },
        stringCols.length > 0 && {
          id: 'insight_2',
          text: `${stringCols[0].name} has ${stringCols[0].uniqueCount} unique values`,
        },
        {
          id: 'insight_3',
          text: `Dataset contains ${profile.rowCount} rows and ${profile.columns.length} columns`,
        },
      ].filter(Boolean);
      filters = [];
    }

    res.json({ charts, insights, filters });
  } catch (error: any) {
    console.error('Suggestions error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate suggestions' });
  }
});

// Export endpoint
app.post('/api/export', async (req, res) => {
  try {
    const { profileId, charts, sampleSize = 100 }: ExportRequest = req.body;

    const profile = profiles.get(profileId);
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    const data = datasets.get(profileId);
    if (!data) {
      return res.status(404).json({ error: 'Dataset not found' });
    }

    const sample = data.slice(0, Math.min(sampleSize, data.length));
    const outputPath = join(process.cwd(), 'uploads', `export_${profileId}_${Date.now()}.zip`);

    await generateExportZip(profile, charts, sample, outputPath);

    res.download(outputPath, `dashboard_${profile.name.replace(/\s+/g, '_')}.zip`, (err) => {
      if (err) {
        console.error('Download error:', err);
      }
      // Clean up file after download
      setTimeout(() => {
        try {
          unlinkSync(outputPath);
        } catch (e) {
          // Ignore cleanup errors
        }
      }, 5000);
    });
  } catch (error: any) {
    console.error('Export error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate export' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', hasGeminiKey: !!process.env.GEMINI_API_KEY });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Gemini API: ${process.env.GEMINI_API_KEY ? 'Enabled' : 'Disabled (set GEMINI_API_KEY to enable)'}`);
});
