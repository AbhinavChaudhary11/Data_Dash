import archiver from 'archiver';
import fs from 'fs-extra';
import path from 'path';
import { ChartConfig, DatasetProfile } from '@data-dash/shared';

const EXPORT_DIR = path.join(process.env.UPLOAD_DIR || './uploads', 'exports');
fs.ensureDirSync(EXPORT_DIR);

export async function generateExportZip(
  charts: ChartConfig[],
  profile: DatasetProfile,
  data: any[]
): Promise<string> {
  const timestamp = Date.now();
  const zipFilename = `dashboard-${timestamp}.zip`;
  const zipPath = path.join(EXPORT_DIR, zipFilename);

  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => {
      resolve(zipPath);
    });

    archive.on('error', (err) => {
      reject(err);
    });

    archive.pipe(output);

    // Frontend files
    archive.append(generateFrontendPackageJson(), { name: 'frontend/package.json' });
    archive.append(generateFrontendViteConfig(), { name: 'frontend/vite.config.ts' });
    archive.append(generateFrontendIndexHtml(), { name: 'frontend/index.html' });
    archive.append(generateFrontendMain(), { name: 'frontend/src/main.tsx' });
    archive.append(generateFrontendApp(charts, profile, data), { name: 'frontend/src/App.tsx' });
    archive.append(generateFrontendChartComponent(), { name: 'frontend/src/Chart.tsx' });
    archive.append(generateFrontendTypes(), { name: 'frontend/src/types.ts' });
    archive.append(generateFrontendTailwindConfig(), { name: 'frontend/tailwind.config.js' });
    archive.append(generateFrontendPostCSS(), { name: 'frontend/postcss.config.js' });
    archive.append(generateFrontendIndexCSS(), { name: 'frontend/src/index.css' });
    archive.append(generateFrontendTSConfig(), { name: 'frontend/tsconfig.json' });
    archive.append(generateFrontendTSConfigNode(), { name: 'frontend/tsconfig.node.json' });

    // Backend files
    archive.append(generateBackendPackageJson(), { name: 'backend/package.json' });
    archive.append(generateBackendServer(charts, profile, data), { name: 'backend/server.js' });
    archive.append(generateBackendData(data), { name: 'backend/data.json' });

    // README
    archive.append(generateReadme(), { name: 'README.md' });

    archive.finalize();
  });
}

function generateFrontendPackageJson(): string {
  return JSON.stringify({
    name: 'data-dash-export',
    private: true,
    version: '1.0.0',
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'tsc && vite build',
      preview: 'vite preview',
    },
    dependencies: {
      react: '^18.2.0',
      'react-dom': '^18.2.0',
      recharts: '^2.10.3',
    },
    devDependencies: {
      '@types/react': '^18.2.43',
      '@types/react-dom': '^18.2.17',
      '@vitejs/plugin-react': '^4.2.1',
      autoprefixer: '^10.4.16',
      postcss: '^8.4.32',
      tailwindcss: '^3.3.6',
      typescript: '^5.3.3',
      vite: '^5.0.8',
    },
  }, null, 2);
}

function generateFrontendViteConfig(): string {
  return `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})
`;
}

function generateFrontendIndexHtml(): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Data Dash Dashboard</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;
}

function generateFrontendMain(): string {
  return `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
`;
}

function generateFrontendApp(charts: ChartConfig[], profile: DatasetProfile, data: any[]): string {
  const chartsJson = JSON.stringify(charts, null, 2);
  const dataJson = JSON.stringify(data.slice(0, 100), null, 2);
  
  // Escape backticks for template string
  const escapedCharts = chartsJson.replace(/`/g, '\\`');
  const escapedData = dataJson.replace(/`/g, '\\`');

  return `import { useState, useEffect } from 'react'
import { ChartConfig } from './types'
import Chart from './Chart'
import './index.css'

const charts: ChartConfig[] = ${escapedCharts}

function App() {
  const [data, setData] = useState<any[]>([])

  useEffect(() => {
    // Try to fetch from backend, fallback to static data
    fetch('/api/data')
      .then(res => res.json())
      .then(json => setData(json.data || []))
      .catch(() => {
        // Fallback to static sample
        setData(${escapedData})
      })
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-pastel-1 via-pastel-2 to-pastel-3 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">${profile.name}</h1>
        <p className="text-gray-600 mb-8">
          ${profile.rowCount.toLocaleString()} rows • ${profile.columnCount} columns
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {charts.map(chart => (
            <div key={chart.id} className="bg-white rounded-2xl p-6 shadow-lg">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">{chart.title}</h2>
              {chart.description && (
                <p className="text-sm text-gray-600 mb-4">{chart.description}</p>
              )}
              <Chart config={chart} data={data} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default App
`;
}

function generateFrontendChartComponent(): string {
  return `import { useMemo } from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  ScatterChart, Scatter, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { ChartConfig } from './types'

interface ChartProps {
  config: ChartConfig
  data: any[]
}

const COLORS = ['#A2D5C6', '#FFD6E0', '#C7D2FE', '#FFE5B4', '#E0C7FF']

export default function Chart({ config, data }: ChartProps) {
  const chartData = useMemo(() => {
    if (!data.length || !config.xAxis) return []

    if (config.groupBy) {
      const grouped = data.reduce((acc, row) => {
        const key = row[config.groupBy!]
        const xVal = row[config.xAxis!]
        const yVal = config.yAxis ? parseFloat(row[config.yAxis]) || 0 : 1

        if (!acc[key]) acc[key] = {}
        acc[key][xVal] = (acc[key][xVal] || 0) + yVal
        return acc
      }, {} as Record<string, Record<string, number>>)

      return Object.entries(grouped).flatMap(([group, values]) =>
        Object.entries(values).map(([x, y]) => ({
          [config.xAxis!]: x,
          [group]: y,
        }))
      )
    }

    if (config.aggregation && config.aggregation !== 'none') {
      const grouped = data.reduce((acc, row) => {
        const xVal = row[config.xAxis!]
        const yVal = config.yAxis ? parseFloat(row[config.yAxis]) || 0 : 0

        if (!acc[xVal]) {
          acc[xVal] = { values: [], count: 0 }
        }
        acc[xVal].values.push(yVal)
        acc[xVal].count++
        return acc
      }, {} as Record<string, { values: number[], count: number }>)

      return Object.entries(grouped).map(([x, { values }]) => {
        let y = 0
        switch (config.aggregation) {
          case 'sum':
            y = values.reduce((a, b) => a + b, 0)
            break
          case 'avg':
            y = values.reduce((a, b) => a + b, 0) / values.length
            break
          case 'min':
            y = Math.min(...values)
            break
          case 'max':
            y = Math.max(...values)
            break
          case 'count':
            y = values.length
            break
        }
        return { [config.xAxis!]: x, [config.yAxis || 'value']: y }
      })
    }

    return data.map(row => ({
      [config.xAxis!]: row[config.xAxis!],
      [config.yAxis || 'value']: config.yAxis ? parseFloat(row[config.yAxis]) || 0 : 1,
    })).slice(0, 100)
  }, [data, config])

  if (!chartData.length) {
    return <div className="text-gray-500 text-center py-8">No data available</div>
  }

  const renderChart = () => {
    switch (config.type) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={config.xAxis} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey={config.yAxis || 'value'} fill="#A2D5C6" />
            </BarChart>
          </ResponsiveContainer>
        )
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={config.xAxis} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey={config.yAxis || 'value'} stroke="#A2D5C6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        )
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey={config.yAxis || 'value'}
                nameKey={config.xAxis}
                cx="50%"
                cy="50%"
                outerRadius={80}
                label
              >
                {chartData.map((_, index) => (
                  <Cell key={\`cell-\${index}\`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )
      case 'scatter':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={config.xAxis} />
              <YAxis dataKey={config.yAxis} />
              <Tooltip />
              <Scatter dataKey={config.yAxis} fill="#A2D5C6" />
            </ScatterChart>
          </ResponsiveContainer>
        )
      case 'area':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={config.xAxis} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey={config.yAxis || 'value'} stroke="#A2D5C6" fill="#A2D5C6" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        )
      default:
        return <div>Unsupported chart type: {config.type}</div>
    }
  }

  return <div className="w-full">{renderChart()}</div>
}
`;
}

function generateFrontendTypes(): string {
  return `export type ChartType = 
  | 'bar'
  | 'line'
  | 'pie'
  | 'scatter'
  | 'area'
  | 'table'
  | 'heatmap'

export type Aggregation = 
  | 'count'
  | 'sum'
  | 'avg'
  | 'min'
  | 'max'
  | 'none'

export interface ChartConfig {
  id: string
  type: ChartType
  title: string
  description?: string
  xAxis?: string
  yAxis?: string
  groupBy?: string
  aggregation?: Aggregation
}
`
}

function generateFrontendTailwindConfig(): string {
  return `/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'pastel-1': '#FFF7FB',
        'pastel-2': '#F7FEFF',
        'pastel-3': '#FEF9F3',
        'accent-1': '#A2D5C6',
        'accent-2': '#FFD6E0',
        'accent-3': '#C7D2FE',
      },
    },
  },
  plugins: [],
}
`;
}

function generateFrontendPostCSS(): string {
  return `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
`;
}

function generateFrontendIndexCSS(): string {
  return `@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
`;
}

function generateFrontendTSConfig(): string {
  return JSON.stringify({
    compilerOptions: {
      target: 'ES2020',
      useDefineForClassFields: true,
      lib: ['ES2020', 'DOM', 'DOM.Iterable'],
      module: 'ESNext',
      skipLibCheck: true,
      moduleResolution: 'bundler',
      allowImportingTsExtensions: true,
      resolveJsonModule: true,
      isolatedModules: true,
      noEmit: true,
      jsx: 'react-jsx',
      strict: true,
      noUnusedLocals: true,
      noUnusedParameters: true,
      noFallthroughCasesInSwitch: true,
    },
    include: ['src'],
    references: [{ path: './tsconfig.node.json' }],
  }, null, 2);
}

function generateFrontendTSConfigNode(): string {
  return JSON.stringify({
    compilerOptions: {
      composite: true,
      skipLibCheck: true,
      module: 'ESNext',
      moduleResolution: 'bundler',
      allowSyntheticDefaultImports: true,
    },
    include: ['vite.config.ts'],
  }, null, 2);
}

function generateBackendPackageJson(): string {
  return JSON.stringify({
    name: 'data-dash-backend',
    version: '1.0.0',
    type: 'module',
    scripts: {
      start: 'node server.js',
      dev: 'node --watch server.js',
    },
    dependencies: {
      express: '^4.18.2',
      cors: '^2.8.5',
    },
  }, null, 2);
}

function generateBackendServer(charts: ChartConfig[], profile: DatasetProfile, data: any[]): string {
  const dataJson = JSON.stringify(data, null, 2);

  return `import express from 'express'
import cors from 'cors'
import fs from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

// Serve data
app.get('/api/data', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(join(__dirname, 'data.json'), 'utf-8'))
    res.json({ success: true, data })
  } catch (error) {
    res.status(500).json({ error: 'Failed to load data' })
  }
})

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.listen(PORT, () => {
  console.log(\`Backend server running on http://localhost:\${PORT}\`)
})
`;
}

function generateBackendData(data: any[]): string {
  return JSON.stringify(data, null, 2);
}

function generateReadme(): string {
  return `# Exported Dashboard

This dashboard was exported from Data Dash.

## Quick Start

### 1. Install Dependencies

\`\`\`bash
# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install
\`\`\`

### 2. Run the Application

**Terminal 1 - Backend:**
\`\`\`bash
cd backend
npm start
\`\`\`

**Terminal 2 - Frontend:**
\`\`\`bash
cd frontend
npm run dev
\`\`\`

### 3. Open in Browser

Visit http://localhost:5173 to view your dashboard.

## Building for Production

\`\`\`bash
cd frontend
npm run build
\`\`\`

The built files will be in \`frontend/dist/\`. Serve them with any static file server.

## Customization

- Edit \`frontend/src/App.tsx\` to modify the dashboard layout
- Edit \`frontend/src/Chart.tsx\` to customize chart rendering
- Update \`backend/data.json\` with your own data

Enjoy your dashboard!
`;
}

