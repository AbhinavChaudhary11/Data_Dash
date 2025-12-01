import type { DatasetProfile, ChartConfig, HeuristicRule } from '@data-dash/shared';

export function generateHeuristicCharts(profile: DatasetProfile): ChartConfig[] {
  const charts: ChartConfig[] = [];
  const rules = getHeuristicRules();
  
  for (const rule of rules) {
    if (rule.match(profile)) {
      const suggestions = rule.suggest(profile);
      charts.push(...suggestions);
    }
  }
  
  // Remove duplicates based on title + type
  const unique = new Map<string, ChartConfig>();
  for (const chart of charts) {
    const key = `${chart.type}_${chart.title}`;
    if (!unique.has(key)) {
      unique.set(key, chart);
    }
  }
  
  return Array.from(unique.values()).slice(0, 8); // Limit to 8 charts
}

function getHeuristicRules(): HeuristicRule[] {
  return [
    // Rule 1: Single numeric column → distribution/histogram
    {
      name: 'numeric-distribution',
      match: (p) => {
        const numericCols = p.columns.filter(c => c.type === 'number');
        return numericCols.length === 1 && p.columns.length === 1;
      },
      suggest: (p) => {
        const numCol = p.columns.find(c => c.type === 'number')!;
        return [{
          id: `chart_${Date.now()}_1`,
          title: `Distribution of ${numCol.name}`,
          description: `Histogram showing the distribution of ${numCol.name}`,
          type: 'bar',
          xAxis: numCol.name,
          yAxis: 'Count',
          aggregation: 'count',
        }];
      },
    },
    
    // Rule 2: One categorical + one numeric → bar chart
    {
      name: 'categorical-numeric',
      match: (p) => {
        const numericCols = p.columns.filter(c => c.type === 'number');
        const stringCols = p.columns.filter(c => c.type === 'string' && (c.uniqueCount || 0) < 20);
        return numericCols.length >= 1 && stringCols.length >= 1;
      },
      suggest: (p) => {
        const numericCols = p.columns.filter(c => c.type === 'number');
        const stringCols = p.columns.filter(c => c.type === 'string' && (c.uniqueCount || 0) < 20);
        
        const charts: ChartConfig[] = [];
        for (const catCol of stringCols.slice(0, 2)) {
          for (const numCol of numericCols.slice(0, 2)) {
            charts.push({
              id: `chart_${Date.now()}_${charts.length}`,
              title: `${numCol.name} by ${catCol.name}`,
              description: `Bar chart comparing ${numCol.name} across ${catCol.name} categories`,
              type: 'bar',
              xAxis: catCol.name,
              yAxis: numCol.name,
              aggregation: 'sum',
            });
          }
        }
        return charts.slice(0, 3);
      },
    },
    
    // Rule 3: Date + numeric → line/area chart
    {
      name: 'time-series',
      match: (p) => {
        const dateCols = p.columns.filter(c => c.type === 'date');
        const numericCols = p.columns.filter(c => c.type === 'number');
        return dateCols.length >= 1 && numericCols.length >= 1;
      },
      suggest: (p) => {
        const dateCol = p.columns.find(c => c.type === 'date')!;
        const numericCols = p.columns.filter(c => c.type === 'number');
        
        return numericCols.slice(0, 2).map((numCol, idx) => ({
          id: `chart_${Date.now()}_${idx}`,
          title: `${numCol.name} Over Time`,
          description: `Time series showing ${numCol.name} trends`,
          type: 'line',
          xAxis: dateCol.name,
          yAxis: numCol.name,
          aggregation: 'sum',
        }));
      },
    },
    
    // Rule 4: Two numeric columns → scatter plot
    {
      name: 'scatter-plot',
      match: (p) => {
        const numericCols = p.columns.filter(c => c.type === 'number');
        return numericCols.length >= 2;
      },
      suggest: (p) => {
        const numericCols = p.columns.filter(c => c.type === 'number');
        if (numericCols.length >= 2) {
          return [{
            id: `chart_${Date.now()}_scatter`,
            title: `${numericCols[0].name} vs ${numericCols[1].name}`,
            description: `Scatter plot showing relationship between ${numericCols[0].name} and ${numericCols[1].name}`,
            type: 'scatter',
            xAxis: numericCols[0].name,
            yAxis: numericCols[1].name,
          }];
        }
        return [];
      },
    },
    
    // Rule 5: Small categorical → pie chart
    {
      name: 'pie-chart',
      match: (p) => {
        const stringCols = p.columns.filter(c => c.type === 'string' && (c.uniqueCount || 0) >= 2 && (c.uniqueCount || 0) <= 10);
        return stringCols.length >= 1;
      },
      suggest: (p) => {
        const stringCol = p.columns.find(c => c.type === 'string' && (c.uniqueCount || 0) >= 2 && (c.uniqueCount || 0) <= 10)!;
        return [{
          id: `chart_${Date.now()}_pie`,
          title: `Distribution of ${stringCol.name}`,
          description: `Pie chart showing ${stringCol.name} breakdown`,
          type: 'pie',
          xAxis: stringCol.name,
          yAxis: 'Count',
          aggregation: 'count',
        }];
      },
    },
    
    // Rule 6: Multiple numeric columns → comparison table
    {
      name: 'numeric-table',
      match: (p) => {
        const numericCols = p.columns.filter(c => c.type === 'number');
        return numericCols.length >= 3;
      },
      suggest: (p) => {
        const numericCols = p.columns.filter(c => c.type === 'number');
        return [{
          id: `chart_${Date.now()}_table`,
          title: `Summary Table`,
          description: `Aggregated statistics for numeric columns`,
          type: 'table',
          aggregation: 'avg',
        }];
      },
    },
  ];
}

