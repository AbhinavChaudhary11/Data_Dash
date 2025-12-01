import {
  DatasetProfile,
  ChartSuggestion,
  ChartConfig,
  Insight,
  ChartType,
  Aggregation,
} from '@data-dash/shared';
import { v4 as uuidv4 } from 'uuid';

export function generateHeuristicSuggestions(
  profile: DatasetProfile
): { charts: ChartSuggestion[]; insights: Insight[] } {
  const charts: ChartSuggestion[] = [];
  const insights: Insight[] = [];

  const numericCols = profile.columns.filter(c => c.type === 'numeric');
  const categoricalCols = profile.columns.filter(c => c.type === 'categorical');
  const temporalCols = profile.columns.filter(c => c.type === 'temporal');

  // Insight: Dataset overview
  insights.push({
    id: uuidv4(),
    text: `Dataset contains ${profile.rowCount.toLocaleString()} rows and ${profile.columnCount} columns.`,
  });

  // Chart 1: If we have numeric columns, create a bar chart
  if (numericCols.length > 0 && categoricalCols.length > 0) {
    const numCol = numericCols[0];
    const catCol = categoricalCols[0];
    
    charts.push({
      config: {
        id: uuidv4(),
        type: 'bar',
        title: `${numCol.name} by ${catCol.name}`,
        description: `Compare ${numCol.name} across different ${catCol.name} categories`,
        xAxis: catCol.name,
        yAxis: numCol.name,
        aggregation: 'sum',
      },
      confidence: 0.8,
      reasoning: 'Bar chart is ideal for comparing numeric values across categories',
    });
  }

  // Chart 2: If we have temporal + numeric, create a line chart
  if (temporalCols.length > 0 && numericCols.length > 0) {
    const timeCol = temporalCols[0];
    const numCol = numericCols[0];
    
    charts.push({
      config: {
        id: uuidv4(),
        type: 'line',
        title: `${numCol.name} Over Time`,
        description: `Trend of ${numCol.name} over ${timeCol.name}`,
        xAxis: timeCol.name,
        yAxis: numCol.name,
        aggregation: 'avg',
      },
      confidence: 0.85,
      reasoning: 'Line chart shows trends over time effectively',
    });
  }

  // Chart 3: If we have multiple numeric columns, create scatter
  if (numericCols.length >= 2) {
    charts.push({
      config: {
        id: uuidv4(),
        type: 'scatter',
        title: `${numericCols[0].name} vs ${numericCols[1].name}`,
        description: `Relationship between ${numericCols[0].name} and ${numericCols[1].name}`,
        xAxis: numericCols[0].name,
        yAxis: numericCols[1].name,
      },
      confidence: 0.75,
      reasoning: 'Scatter plot reveals correlations between numeric variables',
    });
  }

  // Chart 4: Pie chart for categorical distribution
  if (categoricalCols.length > 0) {
    const catCol = categoricalCols[0];
    if (catCol.uniqueCount <= 10 && catCol.uniqueCount > 1) {
      charts.push({
        config: {
          id: uuidv4(),
          type: 'pie',
          title: `Distribution of ${catCol.name}`,
          description: `Proportion of each ${catCol.name} category`,
          xAxis: catCol.name,
          aggregation: 'count',
        },
        confidence: 0.8,
        reasoning: 'Pie chart shows proportions for categorical data',
      });
    }
  }

  // Chart 5: Area chart for temporal data with grouping
  if (temporalCols.length > 0 && numericCols.length > 0 && categoricalCols.length > 0) {
    const timeCol = temporalCols[0];
    const numCol = numericCols[0];
    const catCol = categoricalCols[0];
    
    if (catCol.uniqueCount <= 5) {
      charts.push({
        config: {
          id: uuidv4(),
          type: 'area',
          title: `${numCol.name} Over Time by ${catCol.name}`,
          description: `Stacked area showing ${numCol.name} trends grouped by ${catCol.name}`,
          xAxis: timeCol.name,
          yAxis: numCol.name,
          groupBy: catCol.name,
          aggregation: 'sum',
        },
        confidence: 0.7,
        reasoning: 'Area chart shows composition over time',
      });
    }
  }

  // Additional insights based on data characteristics
  if (numericCols.length > 0) {
    const numCol = numericCols[0];
    if (numCol.stats) {
      insights.push({
        id: uuidv4(),
        text: `${numCol.name} ranges from ${numCol.stats.min?.toFixed(2)} to ${numCol.stats.max?.toFixed(2)} with an average of ${numCol.stats.mean?.toFixed(2)}.`,
      });
    }
  }

  if (categoricalCols.length > 0) {
    const catCol = categoricalCols[0];
    insights.push({
      id: uuidv4(),
      text: `${catCol.name} has ${catCol.uniqueCount} distinct values.`,
    });
  }

  return { charts, insights };
}

