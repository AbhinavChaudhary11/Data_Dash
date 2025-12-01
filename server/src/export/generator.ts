import archiver from 'archiver';
import { createWriteStream, readFileSync } from 'fs';
import { join } from 'path';
import type { ChartConfig, DatasetProfile, ExportRequest } from '@data-dash/shared';

export async function generateExportZip(
  profile: DatasetProfile,
  charts: ChartConfig[],
  sampleData: Record<string, any>[],
  outputPath: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    const output = createWriteStream(outputPath);
    const archive = archiver('zip', { zlib: { level: 9 } });
    
    output.on('close', () => resolve());
    archive.on('error', reject);
    
    archive.pipe(output);
    
    // Frontend files
    archive.append(getFrontendPackageJson(), { name: 'frontend/package.json' });
    archive.append(getFrontendViteConfig(), { name: 'frontend/vite.config.ts' });
    archive.append(getFrontendIndexHtml(), { name: 'frontend/index.html' });
    archive.append(getFrontendMainTsx(), { name: 'frontend/src/main.tsx' });
    archive.append(getFrontendAppTsx(charts), { name: 'frontend/src/App.tsx' });
    archive.append(getFrontendChartComponent(), { name: 'frontend/src/Chart.tsx' });
    archive.append(getFrontendTailwindConfig(), { name: 'frontend/tailwind.config.js' });
    archive.append(getFrontendCss(), { name: 'frontend/src/index.css' });
    archive.append(getFrontendTsConfig(), { name: 'frontend/tsconfig.json' });
    
    // Backend files
    archive.append(getBackendPackageJson(), { name: 'backend/package.json' });
    archive.append(getBackendServerJs(profile, sampleData), { name: 'backend/server.js' });
    
    // Data file
    archive.append(JSON.stringify(sampleData, null, 2), { name: 'backend/data.json' });
    
    // README
    archive.append(getReadme(profile.name), { name: 'README.md' });
    
    archive.finalize();
  });
}

function getFrontendPackageJson(): string {
  return JSON.stringify({
    name: 'data-dash-export',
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
      tailwindcss: '^3.4.0',
      typescript: '^5.3.3',
      vite: '^5.0.8',
    },
  }, null, 2);
}

function getFrontendViteConfig(): string {
  return `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});
`;
}

function getFrontendIndexHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Data Dashboard</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;
}

function getFrontendMainTsx(): string {
  return `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`;
}

function getFrontendAppTsx(charts: ChartConfig[]): string {
  return `import React from 'react';
import Chart from './Chart';

const charts = ${JSON.stringify(charts, null, 2)};

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF7FB] via-[#F7FEFF] to-[#FEF9F3] p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">Data Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {charts.map((chart) => (
            <Chart key={chart.id} config={chart} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
`;
}

function getFrontendChartComponent(): string {
  return `import React from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, ScatterChart, Scatter, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ChartConfig {
  id: string;
  title: string;
  description?: string;
  type: 'bar' | 'line' | 'pie' | 'scatter' | 'area' | 'table';
  xAxis?: string;
  yAxis?: string;
  groupBy?: string;
  aggregation?: 'sum' | 'count' | 'avg' | 'min' | 'max';
}

interface ChartProps {
  config: ChartConfig;
}

// Mock data generator - in production, this would fetch from API
const generateMockData = (config: ChartConfig) => {
  const data = [];
  for (let i = 0; i < 10; i++) {
    const item: any = {};
    if (config.xAxis) item[config.xAxis] = \`Category \${i + 1}\`;
    if (config.yAxis) item[config.yAxis] = Math.floor(Math.random() * 100);
    data.push(item);
  }
  return data;
};

const COLORS = ['#A2D5C6', '#FFD6E0', '#C7D2FE', '#F4D03F', '#85C1E2'];

export default function Chart({ config }: ChartProps) {
  const data = generateMockData(config);
  
  const renderChart = () => {
    switch (config.type) {
      case 'bar':
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={config.xAxis} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey={config.yAxis} fill={COLORS[0]} />
          </BarChart>
        );
      case 'line':
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={config.xAxis} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey={config.yAxis} stroke={COLORS[1]} />
          </LineChart>
        );
      case 'pie':
        return (
          <PieChart>
            <Pie
              data={data}
              dataKey={config.yAxis || 'value'}
              nameKey={config.xAxis}
              cx="50%"
              cy="50%"
              outerRadius={80}
              label
            >
              {data.map((entry, index) => (
                <Cell key={\`cell-\${index}\`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        );
      case 'scatter':
        return (
          <ScatterChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={config.xAxis} />
            <YAxis dataKey={config.yAxis} />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
            <Scatter dataKey={config.yAxis} fill={COLORS[2]} />
          </ScatterChart>
        );
      case 'area':
        return (
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={config.xAxis} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey={config.yAxis} stroke={COLORS[3]} fill={COLORS[3]} />
          </AreaChart>
        );
      case 'table':
        return (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white rounded-lg">
              <thead>
                <tr>
                  <th className="px-4 py-2 border">Column</th>
                  <th className="px-4 py-2 border">Value</th>
                </tr>
              </thead>
              <tbody>
                {data.map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-2 border">{Object.keys(row)[0]}</td>
                    <td className="px-4 py-2 border">{Object.values(row)[0]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      default:
        return <div>Unsupported chart type</div>;
    }
  };
  
  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-2">{config.title}</h3>
      {config.description && (
        <p className="text-sm text-gray-600 mb-4">{config.description}</p>
      )}
      <ResponsiveContainer width="100%" height={300}>
        {renderChart()}
      </ResponsiveContainer>
    </div>
  );
}
`;
}

function getFrontendTailwindConfig(): string {
  return `/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'pastel-pink': '#FFF7FB',
        'pastel-mint': '#F7FEFF',
        'pastel-cream': '#FEF9F3',
        'accent-mint': '#A2D5C6',
        'accent-rose': '#FFD6E0',
        'accent-lavender': '#C7D2FE',
      },
    },
  },
  plugins: [],
};
`;
}

function getFrontendCss(): string {
  return `@tailwind base;
@tailwind components;
@tailwind utilities;
`;
}

function getFrontendTsConfig(): string {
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

function getBackendPackageJson(): string {
  return JSON.stringify({
    name: 'data-dash-backend',
    version: '1.0.0',
    type: 'module',
    scripts: {
      start: 'node server.js',
    },
    dependencies: {
      express: '^4.18.2',
      cors: '^2.8.5',
    },
  }, null, 2);
}

function getBackendServerJs(profile: DatasetProfile, sampleData: Record<string, any>[]): string {
  return `import express from 'express';
import cors from 'cors';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

const data = JSON.parse(readFileSync(join(__dirname, 'data.json'), 'utf-8'));

app.get('/api/data', (req, res) => {
  res.json(data);
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(\`Server running on http://localhost:\${PORT}\`);
});
`;
}

function getReadme(datasetName: string): string {
  return `# Data Dashboard Export

This is an exported dashboard for "${datasetName}".

## Quick Start

1. Install dependencies:
\`\`\`bash
cd backend && npm install
cd ../frontend && npm install
\`\`\`

2. Start the backend:
\`\`\`bash
cd backend
npm start
\`\`\`

3. Start the frontend (in a new terminal):
\`\`\`bash
cd frontend
npm run dev
\`\`\`

4. Open http://localhost:3000 in your browser.

## Project Structure

- \`frontend/\` - React + Vite application with charts
- \`backend/\` - Express server serving the dataset as JSON
- \`data.json\` - Sample dataset

## Customization

You can modify the charts in \`frontend/src/App.tsx\` and customize the styling in \`frontend/tailwind.config.js\`.

The backend serves data from \`backend/data.json\`. Update this file to use your full dataset.
`;
}

