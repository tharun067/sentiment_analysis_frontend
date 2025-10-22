# Sentiment Analysis App (Frontend)

A responsive single-page frontend for visualizing sentiment analysis and competitor insights. Built with React, Vite, and TypeScript. The app includes interactive charts (line, bar, donut), a word cloud, and a competitor analysis dashboard. Data is provided by a separate FastAPI backend (see "Backend / API integration").

## Features

- Interactive dashboard and competitor analysis
- Line, bar, and donut charts for sentiment trends
- Word cloud visualization
- Backend data integration via FastAPI endpoints
- Built with Vite + React + TypeScript, styled with Tailwind CSS

## Tech stack

- React 18
- Vite 5
- TypeScript 5
- Tailwind CSS
- FastAPI (backend – separate project) for data endpoints
- ESlint for linting

## Prerequisites

- Node.js 18+ (recommend LTS)
- npm (or pnpm/yarn) configured on your machine

Note: Commands below assume PowerShell on Windows. Replace with your shell's equivalent if needed.

## Installation

1. Clone the repository and change into the project directory:

   cd path/to/sentiment_analysis_frontend

2. Install dependencies (npm):

   npm install

## Backend / API integration

The frontend expects a FastAPI backend that serves JSON endpoints for sentiment data and competitor analysis. Configure the frontend to point to your FastAPI server using a single client-exposed Vite variable in a `.env` file at the project root:

```
VITE_API_BASE_URL=http://localhost:8000/api
```

Notes:
- Vite requires client-exposed variables to be prefixed with `VITE_`.
- If your backend requires authentication, you can add an additional public variable (for simple API keys) such as `VITE_API_KEY`, but prefer secure server-to-server auth for sensitive tokens.
- Ensure your FastAPI app enables CORS for the frontend origin (for development `http://localhost:5173`). Example in FastAPI:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
   CORSMiddleware,
   allow_origins=["http://localhost:5173"],
   allow_credentials=True,
   allow_methods=["*"],
   allow_headers=["*"],
)
```

Example API endpoints the frontend expects (adjust to your backend implementation):

- GET /api/health — simple liveness/health check
- GET /api/sentiments?range=30 — sentiment time-series and aggregated metrics
- POST /api/analyze — submit text to analyze; returns sentiment + metadata
- GET /api/competitors — competitor sentiment summaries and comparisons

Update `src/services/api.ts` to point to `process.env.VITE_API_BASE_URL` and adapt the endpoints/paths used by your FastAPI server.

## Available scripts

The project's `package.json` exposes these scripts:

- `npm run dev` — start the Vite dev server
- `npm run build` — build for production
- `npm run preview` — locally preview the production build
- `npm run lint` — run ESLint on the project
- `npm run typecheck` — run TypeScript type checks (no emit)

Example (PowerShell):

```
npm run dev
```

## Project structure

Key files and folders:

- `index.html` — Vite entry HTML
- `src/main.tsx` — app bootstrap
- `src/App.tsx` — top-level app component
- `src/index.css` — global styles (Tailwind entry)
- `src/components/` — React components (dashboard, charts, loaders, toast)
- `src/components/charts/` — chart components (BarChart, LineChart, DonutChart, WordCloud, etc.)
- `src/services/api.ts` — API / Supabase client wrapper
- `src/types/` — TypeScript types and interfaces
- `vite.config.ts` — Vite configuration

## Linting & Type checking

Run ESLint:

```
npm run lint
```

Run TypeScript checks:

```
npm run typecheck
```

## Troubleshooting

- If `npm run dev` fails with a Node version error, upgrade Node to a supported LTS (Node 18+ recommended).
- If charts or data fail to load, confirm `VITE_API_BASE_URL` in your `.env` file and verify your FastAPI server is running and reachable. Use the `/api/health` endpoint to validate connectivity.
- If Tailwind styles don't appear, ensure `index.css` imports the Tailwind directives and that `tailwind.config.js` is present.
- Dev server default port is 5173 — if it's in use, Vite will offer another port. You can configure a port in `vite.config.ts`.

## Contributing

1. Open an issue to discuss major changes.
2. Create a branch for your work.
3. Submit a PR with a clear description and tests where applicable.

## License

This repository does not include a license file. Add a `LICENSE` if you intend to open-source or distribute this project.

---

If you want, I can also add a short `README` badge section, a contributing guide, or set up a `.env.example` file for the required environment variables.
