import { GoogleGenerativeAI } from '@google/generative-ai';
import { DatasetProfile, AIRecommendations, ChartSuggestion, Insight } from '@data-dash/shared';
import { sampleData, aliasColumns, applyAliases } from '@data-dash/shared';
import { generateHeuristicSuggestions } from './heuristics';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs-extra';
import path from 'path';

const CACHE_DIR = path.join(process.env.UPLOAD_DIR || './uploads', 'cache');
fs.ensureDirSync(CACHE_DIR);

// Simple in-memory cache (in production, use Redis or similar)
const aiCache = new Map<string, { recommendations: AIRecommendations; timestamp: number }>();
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Single-call Gemini prompt template as specified
 */
function buildGeminiPrompt(
  profile: DatasetProfile,
  sampledData: any[],
  columnAliases: Map<string, string>
): string {
  const aliasMap = Array.from(columnAliases.entries())
    .map(([original, alias]) => `${alias}: ${original}`)
    .join('\n');

  return `You are a data visualization expert. Analyze this dataset and suggest 3-5 charts plus 2-3 insights.

DATASET PROFILE:
- Rows: ${profile.rowCount}
- Columns: ${profile.columnCount}
- Column types:
${profile.columns.map(c => `  - ${c.name}: ${c.type} (${c.uniqueCount} unique values)`).join('\n')}

COLUMN ALIASES (for token efficiency):
${aliasMap}

SAMPLE DATA (first 10 rows):
${JSON.stringify(sampledData.slice(0, 10), null, 2)}

For each chart, provide:
1. chartType: one of ["bar", "line", "pie", "scatter", "area", "table"]
2. title: concise chart title
3. description: brief explanation
4. xAxis: column alias for X-axis (or null)
5. yAxis: column alias for Y-axis (or null)
6. groupBy: column alias for grouping (or null)
7. aggregation: one of ["count", "sum", "avg", "min", "max", "none"]
8. confidence: 0-1 score
9. reasoning: why this chart is recommended

For insights, provide short bullet points (1-2 sentences each) highlighting interesting patterns.

Respond ONLY with valid JSON in this exact format:
{
  "charts": [
    {
      "chartType": "bar",
      "title": "...",
      "description": "...",
      "xAxis": "C1",
      "yAxis": "C2",
      "groupBy": null,
      "aggregation": "sum",
      "confidence": 0.9,
      "reasoning": "..."
    }
  ],
  "insights": [
    {
      "text": "Short insight text",
      "expanded": "Optional longer explanation"
    }
  ]
}`;
}

/**
 * Parse and validate Gemini response
 */
function parseGeminiResponse(
  response: string,
  columnAliases: Map<string, string>,
  profile: DatasetProfile
): AIRecommendations {
  try {
    // Extract JSON from response (handle markdown code blocks)
    let jsonStr = response.trim();
    if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/```json?\n?/g, '').replace(/```\n?/g, '');
    }

    const parsed = JSON.parse(jsonStr);

    // Reverse alias mapping
    const reverseAliases = new Map<string, string>();
    columnAliases.forEach((alias, original) => {
      reverseAliases.set(alias, original);
    });

    const charts: ChartSuggestion[] = (parsed.charts || []).map((c: any) => {
      const xAxis = c.xAxis ? reverseAliases.get(c.xAxis) || c.xAxis : undefined;
      const yAxis = c.yAxis ? reverseAliases.get(c.yAxis) || c.yAxis : undefined;
      const groupBy = c.groupBy ? reverseAliases.get(c.groupBy) || c.groupBy : undefined;

      return {
        config: {
          id: uuidv4(),
          type: c.chartType || 'bar',
          title: c.title || 'Untitled Chart',
          description: c.description,
          xAxis,
          yAxis,
          groupBy,
          aggregation: c.aggregation || 'none',
        },
        confidence: c.confidence || 0.5,
        reasoning: c.reasoning,
      };
    });

    const insights: Insight[] = (parsed.insights || []).map((i: any) => ({
      id: uuidv4(),
      text: i.text || '',
      expanded: i.expanded,
    }));

    return { charts, insights };
  } catch (error) {
    console.error('Failed to parse Gemini response:', error);
    throw new Error('Invalid response format from AI');
  }
}

/**
 * Main AI recommendations function
 */
export async function getAIRecommendations(
  profile: DatasetProfile,
  data: any[],
  options: { apiKey?: string; useCache?: boolean } = {}
): Promise<AIRecommendations> {
  const { apiKey = process.env.GEMINI_API_KEY, useCache = true } = options;

  // Check cache first
  if (useCache) {
    const cached = aiCache.get(profile.fingerprint);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return cached.recommendations;
    }
  }

  // Fall back to heuristics if no API key
  if (!apiKey) {
    console.log('No Gemini API key, using heuristics');
    return generateHeuristicSuggestions(profile);
  }

  try {
    // Strategic sampling
    const sampledData = sampleData(data, 100, 10);
    
    // Create aliases to reduce tokens
    const columnAliases = aliasColumns(profile.columns.map(c => c.name));
    const aliasedData = applyAliases(sampledData, columnAliases);

    // Build prompt
    const prompt = buildGeminiPrompt(profile, aliasedData, columnAliases);

    // Call Gemini
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    const result = await model.generateContent(prompt);
    const response = result.response.text();

    // Parse response
    const recommendations = parseGeminiResponse(response, columnAliases, profile);

    // Cache result
    if (useCache) {
      aiCache.set(profile.fingerprint, {
        recommendations,
        timestamp: Date.now(),
      });
    }

    return recommendations;
  } catch (error: any) {
    console.error('AI recommendation error:', error);
    // Fall back to heuristics on any error
    return generateHeuristicSuggestions(profile);
  }
}

