import { GoogleGenerativeAI } from '@google/generative-ai';
import type { DatasetProfile, ChartConfig, Insight, FilterConfig } from '@data-dash/shared';
import { generateHeuristicCharts } from './heuristics.js';

const CACHE = new Map<string, { charts: ChartConfig[]; insights: Insight[]; filters: FilterConfig[] }>();

export async function getAIRecommendations(
  profile: DatasetProfile,
  samples: Record<string, any>[],
  options?: { apiKey?: string; maxTokens?: number; useCache?: boolean }
): Promise<{ charts: ChartConfig[]; insights: Insight[]; filters: FilterConfig[] }> {
  const { apiKey, maxTokens = 2000, useCache = true } = options || {};
  
  if (!apiKey) {
    console.log('No Gemini API key provided, falling back to heuristics');
    return fallbackToHeuristics(profile);
  }
  
  // Check cache
  if (useCache && CACHE.has(profile.fingerprint)) {
    return CACHE.get(profile.fingerprint)!;
  }
  
  try {
    // Sample and alias columns to reduce tokens
    const sampleSize = Math.min(10, samples.length);
    const sampled = samples.slice(0, sampleSize);
    
    // Create aliases for long column names
    const aliases: Record<string, string> = {};
    profile.columns.forEach((col, idx) => {
      aliases[col.name] = `C${idx + 1}`;
    });
    
    // Build compact profile string
    const profileStr = profile.columns.map((col, idx) => {
      const alias = aliases[col.name];
      const stats = col.type === 'number' 
        ? `[min:${col.min},max:${col.max},mean:${col.mean?.toFixed(1)}]`
        : col.type === 'string'
        ? `[unique:${col.uniqueCount}]`
        : '';
      return `${alias}(${col.name}):${col.type}${stats}`;
    }).join(';');
    
    // Build sample data with aliases
    const sampleStr = sampled.map((row, idx) => {
      const values = profile.columns.map(col => {
        const val = row[col.name];
        return val === null || val === undefined ? 'null' : String(val).substring(0, 20);
      }).join('|');
      return `${idx + 1}:${values}`;
    }).join('\n');
    
    const prompt = `You are a data visualization expert. Analyze this dataset and suggest charts, insights, and useful filters.

Dataset Profile:
${profileStr}

Column Aliases:
${Object.entries(aliases).map(([name, alias]) => `${alias}=${name}`).join(', ')}

Sample Data (${sampleSize} rows):
${sampleStr}

Row Count: ${profile.rowCount}

Generate:
1. 3-6 chart suggestions as JSON array: [{"id":"chart1","title":"...","description":"...","type":"bar|line|pie|scatter|area|table","xAxis":"...","yAxis":"...","groupBy":"...","aggregation":"sum|count|avg|min|max"}]
2. 3-5 short insights as JSON array: [{"id":"insight1","text":"..."}]
3. 2-3 useful filter suggestions as JSON array: [{"column":"...","operator":"equals|contains|greaterThan|lessThan","value":"..."}]

Respond ONLY with valid JSON in this exact format:
{
  "charts": [...],
  "insights": [...],
  "filters": [...]
}

Keep titles concise (<60 chars), descriptions brief (<120 chars), insights actionable (<100 chars).`;

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        maxOutputTokens: maxTokens,
        temperature: 0.7,
      },
    });
    
    const response = result.response;
    const text = response.text();
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in Gemini response');
    }
    
    const parsed = JSON.parse(jsonMatch[0]);
    
    // Replace aliases back to column names in charts
    const charts: ChartConfig[] = (parsed.charts || []).map((chart: any) => {
      const replaceAlias = (str?: string) => {
        if (!str) return str;
        for (const [name, alias] of Object.entries(aliases)) {
          if (str === alias || str.includes(alias)) {
            return name;
          }
        }
        return str;
      };
      
      return {
        id: chart.id || `chart_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: chart.title || 'Untitled Chart',
        description: chart.description,
        type: chart.type || 'bar',
        xAxis: replaceAlias(chart.xAxis),
        yAxis: replaceAlias(chart.yAxis),
        groupBy: replaceAlias(chart.groupBy),
        aggregation: chart.aggregation,
        filters: chart.filters,
      };
    });
    
    const insights: Insight[] = (parsed.insights || []).map((insight: any, idx: number) => ({
      id: insight.id || `insight_${Date.now()}_${idx}`,
      text: insight.text || '',
      expandedText: insight.expandedText,
    }));
    
    const filters: FilterConfig[] = (parsed.filters || []).map((filter: any) => {
      const replaceAlias = (str: string) => {
        for (const [name, alias] of Object.entries(aliases)) {
          if (str === alias) return name;
        }
        return str;
      };
      
      return {
        column: replaceAlias(filter.column),
        operator: filter.operator || 'equals',
        value: filter.value,
      };
    });
    
    const result_obj = { charts, insights, filters };
    
    // Cache result
    if (useCache) {
      CACHE.set(profile.fingerprint, result_obj);
    }
    
    return result_obj;
  } catch (error) {
    console.error('Gemini API error:', error);
    return fallbackToHeuristics(profile);
  }
}

function fallbackToHeuristics(profile: DatasetProfile): {
  charts: ChartConfig[];
  insights: Insight[];
  filters: FilterConfig[];
} {
  const charts = generateHeuristicCharts(profile);
  
  // Generate basic insights from heuristics
  const insights: Insight[] = [];
  const numericCols = profile.columns.filter(c => c.type === 'number');
  const stringCols = profile.columns.filter(c => c.type === 'string');
  
  if (numericCols.length > 0) {
    const col = numericCols[0];
    insights.push({
      id: 'insight_1',
      text: `${col.name} ranges from ${col.min} to ${col.max}`,
      expandedText: `The ${col.name} column has a mean of ${col.mean?.toFixed(2)} with values ranging from ${col.min} to ${col.max}. This suggests ${col.max! - col.min! > col.mean! * 2 ? 'high variability' : 'relatively consistent'} data.`,
    });
  }
  
  if (stringCols.length > 0) {
    const col = stringCols[0];
    insights.push({
      id: 'insight_2',
      text: `${col.name} has ${col.uniqueCount} unique values`,
      expandedText: `The ${col.name} column contains ${col.uniqueCount} distinct values out of ${profile.rowCount} total rows, indicating ${col.uniqueCount! / profile.rowCount > 0.9 ? 'high diversity' : 'some grouping potential'}.`,
    });
  }
  
  insights.push({
    id: 'insight_3',
    text: `Dataset contains ${profile.rowCount} rows and ${profile.columns.length} columns`,
    expandedText: `Your dataset has ${profile.rowCount} data points across ${profile.columns.length} columns. This provides ${profile.rowCount >= 100 ? 'sufficient' : 'limited'} data for analysis.`,
  });
  
  return { charts, insights, filters: [] };
}

