# Data Dash

A beautiful, AI-powered data visualization dashboard that transforms your CSV and Excel files into interactive dashboards with intelligent chart suggestions.


## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)


---

## Features

### 🎨 User Interface

- **Beautiful Pastel Theme** - Soft, modern design with carefully chosen pastel colors
- **Smooth Animations** - Micro-interactions and transitions for delightful UX
- **Responsive Design** - Fully responsive layout that works on desktop, tablet, and mobile
- **Accessible** - High contrast mode support and keyboard navigation
- **Drag & Drop Upload** - Intuitive file upload with drag-and-drop support
- **Real-time Preview** - Live chart preview in the editor

### 📊 Data Visualization

- **6 Chart Types** - Bar, Line, Pie, Scatter, Area, and Table charts
- **Smart Chart Suggestions** - AI-powered or heuristic-based recommendations
- **Interactive Charts** - Built with Recharts for smooth interactions
- **Chart Customization** - Visual editor with live preview
- **Chart Management** - Pin, edit, remove, and reorder charts
- **Multiple Aggregations** - Sum, Count, Average, Min, Max

### 🧠 Intelligence

- **AI-Powered Insights** - Google Gemini integration for intelligent analysis
- **Heuristic Engine** - Rule-based chart suggestions that work without AI
- **Automatic Schema Inference** - Detects column types (string, number, date, boolean)
- **Smart Sampling** - Efficient data sampling for AI analysis
- **Caching System** - Fingerprint-based caching to avoid duplicate API calls
- **Graceful Fallback** - Automatically falls back to heuristics if AI fails

### 📤 Export & Sharing

- **Export to Code** - Generate a complete, runnable React + Node.js project
- **Self-Contained Export** - Includes all dependencies and configuration
- **Dashboard Saving** - Save dashboard state locally
- **ZIP Download** - Single-click download of complete project

### 🔧 Developer Experience

- **TypeScript** - Full type safety across the stack
- **Monorepo Structure** - Organized workspace with shared types
- **Hot Reload** - Fast development with instant updates
- **Unit Tests** - Comprehensive test coverage
- **Error Handling** - Robust error handling with user-friendly messages

---

## Tech Stack

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18.2.0 | UI framework |
| **TypeScript** | 5.3.3 | Type safety |
| **Vite** | 5.0.8 | Build tool & dev server |
| **Tailwind CSS** | 3.4.0 | Utility-first CSS framework |
| **Recharts** | 2.10.3 | Chart library |
| **React Router** | 6.21.1 | Client-side routing |
| **PostCSS** | 8.4.32 | CSS processing |
| **Autoprefixer** | 10.4.16 | CSS vendor prefixing |

### Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 18+ | Runtime environment |
| **Express** | 4.18.2 | Web framework |
| **TypeScript** | 5.3.3 | Type safety |
| **Multer** | 1.4.5-lts.1 | File upload handling |
| **CSV-Parse** | 5.5.6 | CSV file parsing |
| **XLSX** | 0.18.5 | Excel file parsing |
| **CORS** | 2.8.5 | Cross-origin resource sharing |
| **dotenv** | 16.3.1 | Environment variable management |

### AI & Data Processing

| Technology | Version | Purpose |
|------------|---------|---------|
| **Google Generative AI** | 0.21.0 | Gemini API integration |
| **Archiver** | 7.0.1 | ZIP file generation |
| **crypto** | Built-in | File fingerprinting & hashing |

### Development Tools

| Technology | Version | Purpose |
|------------|---------|---------|
| **Concurrently** | 8.2.2 | Run multiple npm scripts |
| **tsx** | 4.7.0 | TypeScript execution |
| **Vitest** | 1.1.0 | Unit testing framework |
| **TypeScript** | 5.3.3 | Type checking |



## Architecture

### Monorepo Structure

```
data-dash/
├── client/              # React frontend application
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   └── App.tsx      # Main app component
│   ├── public/          # Static assets
│   └── package.json
├── server/              # Express backend application
│   ├── src/
│   │   ├── engine/      # AI & heuristic engines
│   │   ├── export/      # Export functionality
│   │   ├── utils/       # Utility functions
│   │   └── index.ts     # Server entry point
│   └── package.json
├── shared/              # Shared TypeScript types
│   ├── src/
│   │   └── index.ts     # Type definitions
│   └── package.json
└── package.json         # Root workspace config
```

### System Architecture

```
┌─────────────┐
│   Browser   │
│  (React)    │
└──────┬──────┘
       │ HTTP/REST API
       │
┌──────▼──────────────────┐
│   Express Server        │
│  ┌────────────────────┐ │
│  │  Upload Handler    │ │
│  │  (Multer)          │ │
│  └────────────────────┘ │
│  ┌────────────────────┐ │
│  │  File Parser       │ │
│  │  (CSV/XLSX)        │ │
│  └────────────────────┘ │
│  ┌────────────────────┐ │
│  │  Schema Inference  │ │
│  └────────────────────┘ │
│  ┌────────────────────┐ │
│  │  Suggestion Engine │ │
│  │  ├─ AI (Gemini)    │ │
│  │  └─ Heuristics     │ │
│  └────────────────────┘ │
│  ┌────────────────────┐ │
│  │  Export Generator  │ │
│  └────────────────────┘ │
└─────────────────────────┘
```


## Sample Datasets

Three sample CSV files are included in the project root:

1. **`sample-sales-data.csv`** - Sales data with dates, products, regions
2. **`sample-employee-data.csv`** - Employee data with departments, salaries
3. **`sample-weather-data.csv`** - Weather data across multiple cities

Use these to test the application!

---
