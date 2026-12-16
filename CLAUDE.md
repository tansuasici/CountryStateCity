# Country State City - Project Guide

## Project Overview

This is a **dual-purpose project**: a Next.js web application (documentation site) AND an NPM package (`@tansuasici/country-state-city`) providing world location data (250+ countries, 5000+ states, 150,000+ cities).

- **Website**: https://countrystatecity.tansuasici.com
- **NPM Package**: `@tansuasici/country-state-city`
- **License**: MIT
- **Author**: Tansu Asici

## Tech Stack

- **Framework**: Next.js 16 (App Router, static export via `output: "export"`)
- **Language**: TypeScript 5
- **Docs Framework**: Fumadocs (fumadocs-core, fumadocs-ui, fumadocs-mdx)
- **CSS**: Tailwind CSS 4
- **Icons**: lucide-react
- **Map**: MapLibre GL JS 3D globe projection
- **Build (NPM lib)**: Rollup (3 builds: browser ESM, Node CJS, Node ESM)
- **Hosting**: Nginx static hosting (`out/`) plus a standalone Node REST/GraphQL service
- **Font**: DM Sans + JetBrains Mono (Google Fonts)

## Project Structure

```
country-state-city/
├── app/                          # Next.js App Router pages
│   ├── layout.tsx                # Root layout (RootProvider, metadata, SEO, JSON-LD)
│   ├── globals.css               # Tailwind v4 + Fumadocs CSS imports
│   ├── (home)/                   # Route group: homepage + map
│   │   ├── layout.tsx            # HomeLayout (Fumadocs)
│   │   ├── page.tsx              # Homepage (hero, features, stats)
│   │   └── map/page.tsx          # Interactive world map
│   ├── docs/                     # Documentation section
│   │   ├── layout.tsx            # DocsLayout with sidebar
│   │   └── [[...slug]]/page.tsx  # Catch-all docs page renderer
│   ├── sitemap.ts                # Dynamic sitemap
│   └── robots.ts                 # Robots.txt config
├── content/docs/                 # MDX documentation files
│   ├── meta.json                 # Sidebar navigation order
│   ├── index.mdx                 # Getting Started
│   ├── installation.mdx          # Installation guide
│   ├── api-reference.mdx         # API Reference
│   ├── data-structures.mdx       # TypeScript interfaces
│   ├── formats.mdx               # Output formats (JSON/CSV/XML/YAML)
│   ├── mcp.mdx                   # MCP Integration guide
│   ├── playground.mdx            # Interactive playground
│   └── contributing.mdx          # Contributing guide
├── components/
│   ├── WorldMap.tsx               # MapLibre 3D globe component
│   ├── DataPlaygroundMDX.tsx      # Interactive API playground (MDX-embedded)
│   └── mdx.tsx                   # MDX component provider
├── lib/
│   ├── source.ts                 # Fumadocs source loader
│   ├── layout.shared.tsx         # Shared nav/link config for Fumadocs layouts
│   ├── countries.ts              # Data access helpers (wraps browser build)
│   ├── data.ts                   # DataService class
│   ├── formatters.ts             # CSV/XML/YAML formatters for web app
│   └── stats.ts                  # Dataset totals and release metadata
├── types/
│   └── index.ts                  # TypeScript interfaces (Country, State, City, Timezone)
├── data/                         # Raw JSON data files
│   ├── country.json              # All countries
│   ├── state.json                # All states
│   ├── city.json                 # All cities (optimized format)
│   └── cities/                   # Per-country city files
├── countrystatecity-npm/         # NPM package source
│   ├── src/
│   │   ├── index.ts              # Node entry (reads JSON from filesystem)
│   │   ├── index.browser.ts      # Browser entry (imports JSON directly)
│   │   ├── index.node.ts         # Node-specific entry
│   │   ├── types.ts              # Package type definitions
│   │   └── formatters.ts         # Package formatters
│   └── dist/                     # Built package output
├── countrystatecity-mcp/         # MCP server: separate package @tansuasici/country-state-city-mcp
├── source.config.ts              # Fumadocs MDX collection config
├── next.config.mjs               # Next.js config (wrapped with createMDX)
├── postcss.config.mjs            # PostCSS config (@tailwindcss/postcss)
├── rollup.config.js              # Rollup config for NPM package build
├── tsconfig.json                 # TypeScript config (includes collections/* alias)
├── deploy/                       # Nginx and systemd production configuration
└── package.json                  # Dependencies and scripts
```

## Key Commands

```bash
npm run dev              # Start dev server (Turbopack)
npm run build:prod       # Build for production (auto version bump)
npm run build:lib        # Build NPM package with Rollup
npm run build:mcp        # Build the MCP package bin with esbuild
npm run lint             # Run ESLint
npm run test             # Run tests with Vitest
```

## Architecture Notes

### Dual Build System

1. **Next.js build** (`next build`): Generates the Nginx-served static site in `out/`
2. **Rollup build** (`rollup -c`): Generates NPM package in `countrystatecity-npm/dist/` with four builds:
   - `index.browser.js` (ESM, tree-shakeable, imports JSON directly)
   - `index.node.cjs` (CommonJS, reads files from disk via `fs`)
   - `index.node.mjs` (ESM for Node, reads files from disk via `fs`)
   - `countries-lite.js` (self-contained ESM, country rows inlined, no imports)

### Fumadocs Setup

- `source.config.ts` defines MDX collections (`content/docs/`)
- `lib/source.ts` creates the Fumadocs loader with `/docs` base URL
- `lib/layout.shared.tsx` provides shared nav config (logo, links)
- `components/mdx.tsx` provides MDX component mappings
- `.source/` directory is auto-generated (gitignored)
- Path alias: `collections/*` → `.source/*`

### Data Format

- Two city datasets live in `data/`:
  - `city.json` (~42 MB) — **full** field format (`id`, `name`, `stateId`, `stateCode`, `stateName`, `countryId`, ...). Canonical source; not shipped in the npm package.
  - `cities.columnar.json` (~4.8 MB) — **column-oriented** format (one column per field: delta ids, names joined by line feeds, run-length state/country ids, delta coordinates ×1e4, numeric QIDs). Generated by `npm run data:artifacts`; encoded and decoded by `countrystatecity-npm/src/city-columns.ts`. Both package entries and the hosted API build City objects from it (`buildCities()` in `countrystatecity-npm/src/records.ts`). Package records return numeric coordinates (`null` when missing).
- Country and state data use standard full-field JSON format. Since 4.1 countries also carry GeoNames fields (`geonameId`, `continentCode`, `area`, `population`, postal code format/regex, `languages`, `neighbours`) applied by `npm run data:country-metadata` from the pinned `data/sources/geonames-countryinfo-*.json` (`scripts/lib/country-geonames.mjs`).
- Since 4.0 the npm package ships only runtime data (country, state, cities.columnar, districts/tr, coverage-report, production-manifest, search/alias-policy). Policies, reports, provenance and migrations are published by the site under `/data/reference/<version>/` (`npm run data:web-reference`, list in `scripts/lib/reference-data.mjs`); boundary files are served under `/data/boundaries/`.
- The web app shows dataset totals via `lib/stats.ts` constants — it does NOT load the city dataset just to display counts.

### Component Patterns

- Interactive components use `"use client"` directive
- Docs pages are server-rendered via Fumadocs
- Browser build (`index.browser`) must be used for website imports (no `fs` module)
- Static imports preferred over dynamic `import()` for reliability

### NPM Package API

The `CountryStateCity` class uses static methods with lazy loading. Since 4.0 every method that reads cities (`getAllCities`, `getCityById`, `getCitiesBy*`, `searchCities`, `getAdministrativeAreas`, `getSettlements`, `searchLocations`, `nearestCenters*`, `exportData`) is async in both entries; the browser entry loads `cities.columnar.json` with a dynamic `import()` on first use. `getStats()` reads counts from `production-manifest.json` and stays sync.

- `getAllCountries(format?)`, `getCountryById(id)`, `getCountryByIso2(code)`
- `getAllStates(format?)`, `getStatesByCountryId(id, format?)`
- `await getAllCities(format?)`, `await getCitiesByStateId(id, format?)`
- `searchCountries(query)`, `searchStates(query, countryId?)`
- `exportData(type, format, options)` for bulk export
- Supports `json`, `csv`, `xml`, `yaml` output formats
- Since 4.2 the package has no runtime dependencies: `formatters.ts` writes XML itself and `js-yaml` (a pinned devDependency) is bundled by Rollup
- `@tansuasici/country-state-city/countries-lite` (`countrystatecity-npm/src/countries-lite.ts`) is a self-contained ESM entry with `iso2`, `iso3`, `name`, `neighbours`, `translations`; Rollup inlines `data/countries-lite.json` (generated by `npm run data:artifacts`)

### Path Aliases

- `@/` maps to the project root
- `collections/*` maps to `.source/*` (Fumadocs generated)

## Environment Files

- `.env.development` - Development environment variables
- `.env.local` - Local override variables
- `.env.production` - Production environment variables
- Uses `env-cmd` to load the correct env file per script

## Deployment

- **Website**: Nginx serves the static `out/` export from `/opt/countrystatecity/current/web`
- **Hosted API**: A systemd-managed Node service listens only on `127.0.0.1:5310`; Nginx proxies `/api`
- **NPM Package**: Published to npm as `@tansuasici/country-state-city`
- **MCP Package**: `@tansuasici/country-state-city-mcp` (from `countrystatecity-mcp/`), published right after the core package with the same version; its bin imports the core package instead of bundling data
- `prepublishOnly` hook runs `build:lib` before npm publish

## Important Considerations

- City data is very large (~150K records). Always use lazy loading and pagination
- The NPM package has separate browser/node entry points to handle fs/path differences
- The site is fully static (no API routes) - all data is bundled at build time
- All components importing from the NPM source must use `index.browser` (not `index`)
- Fumadocs MDX components use specific import paths (e.g. `fumadocs-ui/components/callout`)

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
