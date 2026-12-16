# Admin Dashboard (React + TypeScript)

An e-commerce admin dashboard built as a frontend portfolio project. It shows how I structure a
real-world React app: typed data, an async API layer with loading and error states, a hand-built
data table, charts, validated forms, theming, responsive layout and accessibility — all covered by
tests and deployed automatically with GitHub Actions.

**Live demo:** https://ozgurvatandas.github.io/admin-dashboard-react/

> All data is generated locally in the browser. There is no real backend.

## Features

- **Overview** – four KPI cards with % change versus the previous period, a revenue line chart,
  revenue-by-category bar chart and an orders-by-status donut chart, all driven by a date-range
  filter (7 days, 30 days, 90 days, 12 months). Every chart can also be read as a table.
- **Orders** – a table written from scratch (no table library) with search, status filter,
  sortable columns, page-size selector and pagination.
- **Customers** – searchable customer list and a **customer detail** page with lifetime stats and
  order history.
- **Settings** – a form built with React Hook Form and Zod: inline validation messages, dirty
  tracking, save/discard, success and error feedback. Values are persisted in `localStorage`.
- **Fake async API** – every request waits 300–900 ms. A "Simulate API errors" switch in Settings
  makes ~30% of data requests fail, so the error and retry states can be tried out.
- **Light / dark theme** – follows the OS setting by default, toggle in the header, saved in
  `localStorage`, applied before first paint (no flash).
- **Responsive** – sidebar on desktop, slide-in drawer with backdrop on mobile.
- **Accessible** – semantic landmarks, skip link, labelled inputs, `aria-sort` on sortable
  headers, `aria-invalid`/`aria-describedby` on form errors, live regions for loading and status
  messages, visible focus styles, and status badges that never rely on colour alone.

## Tech stack

| Area      | Choice                                                |
| --------- | ----------------------------------------------------- |
| Framework | React 19, TypeScript (strict)                         |
| Build     | Vite                                                  |
| Styling   | Tailwind CSS v4                                       |
| Routing   | React Router (`HashRouter`)                           |
| Charts    | Recharts                                              |
| Forms     | React Hook Form + Zod                                 |
| State     | React state, Context and custom hooks (no Redux/Zustand) |
| Testing   | Vitest + React Testing Library                        |
| Quality   | ESLint (typescript-eslint, react-hooks)               |
| CI/CD     | GitHub Actions → GitHub Pages                         |

## Getting started

Requires Node.js 20+ (CI uses Node 24).

```bash
npm install
npm run dev        # start the dev server
```

Other scripts:

```bash
npm test           # run the test suite once
npm run test:watch # run tests in watch mode
npm run lint       # ESLint
npm run build      # type-check and build to ./dist
npm run preview    # serve the production build locally
```

## Project structure

```
src/
├── api/client.ts            # fake async API (latency, errors, localStorage for settings)
├── data/mockData.ts         # seeded, typed mock data: products, customers, orders
├── types.ts                 # shared domain types
├── lib/                     # pure, framework-free logic (unit tested)
│   ├── table.ts             #   sortRows, toggleSort, paginate
│   ├── orders.ts            #   order filtering and sort accessors
│   ├── stats.ts             #   date ranges, KPIs and chart aggregations
│   ├── settingsSchema.ts    #   Zod schema for the settings form
│   └── format.ts            #   currency / date / number formatting
├── hooks/
│   ├── useAsync.ts          # loading / success / error state for any request
│   └── useDocumentTitle.ts
├── context/                 # theme context + provider
├── components/
│   ├── layout/              # Layout, Sidebar, Header
│   ├── orders/              # OrdersTable, Pagination (+ tests)
│   ├── settings/            # SettingsForm (+ tests)
│   ├── charts/              # Recharts wrappers and shared chart styling
│   └── ui/                  # Card, KpiCard, StatusBadge, LoadingState, ErrorState, icons
├── pages/                   # one component per route (lazy-loaded)
└── test/                    # test setup and fixtures
```

## Design decisions

- **Logic in pure functions, UI in components.** Sorting, pagination, filtering and all
  dashboard aggregations live in `src/lib` as plain TypeScript functions. They are easy to read,
  easy to test and the components stay small.
- **No global state library.** The only truly global state is the theme, so a small Context is
  enough. Server data is fetched per page with a `useAsync` hook; for a bigger app I would reach
  for a data-fetching library such as TanStack Query instead of a global store.
- **`useAsync` derives its loading state.** Instead of setting `loading = true` inside an effect,
  it remembers which request produced the last result. If the request (e.g. the route param) has
  changed, the hook reports `loading`, so stale data is never shown and a late response from an
  old request is ignored.
- **A fake API with the same shape as a real one.** Components only ever see Promises, so
  replacing `src/api/client.ts` with `fetch` calls would not require UI changes.
- **Deterministic mock data.** A seeded random generator creates the same customers and orders
  for every visitor, while dates are relative to today so the charts never look out of date.
- **Hand-built table.** Writing the table myself keeps the bundle small and shows the underlying
  logic: filter → sort → paginate, with the page reset whenever the result set changes.
- **Zod as the single source of truth for the form.** The schema defines validation rules and the
  TypeScript type of the form values at the same time.
- **HashRouter for GitHub Pages.** Pages has no server-side rewrites, so URLs like `/#/orders`
  make deep links and refreshes work without a custom 404 page.
- **Route-level code splitting.** Pages are loaded with `React.lazy`, so the charting library is
  only downloaded when the Overview page is opened.
- **Theme-aware chart colours.** Chart colours are CSS variables with separate light and dark
  values, and each order status keeps the same colour in the chart and in the table badges.

## Deployment

`.github/workflows/deploy.yml` runs on every push to `main`: install → lint → test → build →
upload `./dist` → deploy to GitHub Pages. In the repository settings, set **Pages → Source** to
**GitHub Actions**. The Vite `base` option is set to `/admin-dashboard-react/` to match the Pages URL.

## License

[MIT](./LICENSE) © Özgür Vatandaş
