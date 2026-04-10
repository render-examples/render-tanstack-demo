# TanStack Playground

An interactive playground for exploring [TanStack Query](https://tanstack.com/query) and [TanStack Table](https://tanstack.com/table) with any public API.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/render-examples/tanstack-playground)

---

## What is this?

Paste any public JSON API URL and instantly see:

- **TanStack Query** fetch the data, cache it, manage loading and error states, and handle background refetching
- **TanStack Table** auto-detect columns from the JSON, then sort, filter, paginate, and toggle column visibility

A live event log records every decision TanStack Query makes — cache hits, cache misses, stale data, invalidation — so you can see exactly what's happening under the hood.

## Features

### TanStack Query capabilities

- **Automatic caching** — switch between APIs; previously fetched data loads instantly from memory
- **Loading & error states** — real-time status pills (Loading, Fetching, Fresh, Stale, Error)
- **Stale time control** — configurable (5s / 30s / 1m / 5m) so you can watch data go stale in real time
- **Cache actions** — Refetch, Invalidate, and Clear Cache buttons to test every cache behavior
- **Response timing** — shows actual API response time in milliseconds
- **CORS handling** — clear error messages when an API blocks browser requests

### TanStack Table capabilities

- **Auto-column detection** — reads the JSON shape and generates columns automatically
- **Sorting** — click any column header to sort ascending/descending
- **Global search** — filter across all columns at once
- **Column visibility** — toggle columns on/off
- **Pagination** — page through results with configurable page size (5/10/20/50)
- **Nested data** — flattens nested objects (e.g. `address.city`) into readable columns

### General

- **6 preset APIs** — JSONPlaceholder Users, Posts, PokeAPI, REST Countries, DummyJSON Products, and GitHub Repos
- **JSON view** — toggle between table and raw JSON to inspect the full response
- **Event log** — collapsible panel showing timestamped cache decisions in real time

## Shareable URLs

The browser URL updates as you interact. Share or bookmark links like:

| Parameter | Example | Effect |
|-----------|---------|--------|
| `url` | `?url=https://jsonplaceholder.typicode.com/users` | Pre-loads this API |
| `staleTime` | `?staleTime=5000` | Sets stale time to 5 seconds |
| `view` | `?view=json` | Opens in JSON view instead of table |
| `embed` | `?embed=true` | Hides header and footer for iframe embedding |

Combine them: `?url=https://pokeapi.co/api/v2/pokemon?limit=50&staleTime=10000&view=table`

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

The built static files are output to `dist/`.

## Deploy to Render

This repo includes a [`render.yaml`](render.yaml) Blueprint for one-click deployment as a static site on Render.

1. Click the **Deploy to Render** button above (or at the bottom of the app)
2. Render reads the `render.yaml` and creates a static site
3. It runs `npm ci && npm run build` and serves the `dist/` folder
4. SPA routing is configured so shareable URLs work when accessed directly

No database, no server, no environment variables required.

## How it works

```
Browser
  ├─ User enters API URL
  ├─ TanStack Query (useQuery) fetches the URL directly from the browser
  ├─ Response is cached in memory (configurable staleTime)
  ├─ TanStack Table (useReactTable) auto-detects columns from the JSON
  └─ Table renders with sorting, filtering, pagination
```

There is no backend. The app is a static site that makes requests directly from the browser to public APIs. This means:

- APIs that allow CORS (most popular ones do) work perfectly
- APIs that block CORS will show a clear error message suggesting you try a preset

## Project structure

```
tanstack-demo/
├── index.html              Entry point (includes theme flash prevention)
├── render.yaml             Render Blueprint for static site deployment
├── vite.config.ts          Vite configuration with path aliases
├── postcss.config.mjs      PostCSS with Tailwind v4
├── package.json
├── tsconfig.json
├── public/
│   └── favicon.svg         Render logo favicon
└── src/
    ├── main.tsx             React root + QueryClientProvider
    ├── App.tsx              Main app: URL state, theme, layout, useQuery
    ├── globals.css          Tailwind + render-dds theme bridge
    ├── components/
    │   ├── ThemeToggle.tsx   Light/dark mode toggle
    │   ├── ApiInput.tsx      URL input + preset buttons
    │   ├── ControlsBar.tsx   Status pills, stale time, cache actions
    │   ├── DataTable.tsx     TanStack Table with auto-column detection
    │   ├── JsonPreview.tsx   Raw JSON response viewer
    │   └── EventLog.tsx      Collapsible cache event log
    └── lib/
        ├── presets.ts        Preset API URLs with descriptions
        ├── url-state.ts      Sync app state with URL query params
        └── blueprint-deploy.ts  Render deploy URL helpers
```

## Stack

| Layer | Technology |
|-------|-----------|
| Build | [Vite](https://vite.dev) |
| UI | [React](https://react.dev) + TypeScript |
| Data fetching | [TanStack Query](https://tanstack.com/query) |
| Table | [TanStack Table](https://tanstack.com/table) |
| Design system | [render-dds](https://github.com/R4ph-t/DDS) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) |
| Hosting | [Render](https://render.com) (static site) |

## License

MIT
