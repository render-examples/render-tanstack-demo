# TanStack Playground

Explore [TanStack Query](https://tanstack.com/query) and [TanStack Table](https://tanstack.com/table) against any public JSON API from the browser.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/render-examples/render-tanstack-demo)

**Prerequisites:** Node.js 20+ and npm.

## Quick start

```bash
npm install
npm run dev
```

Production build output: `dist/` (`npm run build`).

## What you get

The UI runs `useMutation` for fetches, stores responses in the Query cache by URL (`staleTime` + manual actions), and feeds the JSON into `useReactTable` for sort, filter, pagination, and column toggles. Presets and a table/JSON toggle ship with the demo; a collapsible log records cache-related messages. There is no backend, so requests depend on each API’s CORS policy.

## Shareable URLs

Query parameters update as you use the app:

| Parameter | Example | Effect |
|-----------|---------|--------|
| `url` | `?url=https://jsonplaceholder.typicode.com/users` | Pre-loads this API |
| `staleTime` | `?staleTime=5000` | Stale time 5 seconds |
| `view` | `?view=json` | JSON view instead of table |
| `embed` | `?embed=true` | Hides chrome for iframes |

Example: `?url=https://pokeapi.co/api/v2/pokemon?limit=50&staleTime=10000&view=table`

## Deploy

[`render.yaml`](render.yaml) defines a static site: `npm ci && npm run build`, serve `dist/`, SPA fallback for direct URL loads. Use the **Deploy to Render** badge above. No database and no secrets.

## Configuration

No environment variables for local dev or this static deploy.

## Troubleshooting

- **CORS errors in the browser:** the target API must allow your origin. Use a preset that supports browser access, or call the API from your own server instead.

## Project layout

```
tanstack-demo/
├── render.yaml
├── index.html
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── components/
    ├── hooks/          # usePublicApiResponse, useApiEventLog
    └── lib/            # fetch-api, presets, url-state, blueprint helpers
```

## Stack

| Layer | Technology |
|-------|------------|
| Build | [Vite](https://vite.dev) |
| UI | [React](https://react.dev) + TypeScript |
| Data | [TanStack Query](https://tanstack.com/query) |
| Table | [TanStack Table](https://tanstack.com/table) |
| Design | [render-dds](https://github.com/R4ph-t/DDS), [Tailwind CSS v4](https://tailwindcss.com) |
| Host | [Render](https://render.com) static site |

## Contributing

Issues and PRs: [github.com/render-examples/render-tanstack-demo](https://github.com/render-examples/render-tanstack-demo).

## License

MIT
