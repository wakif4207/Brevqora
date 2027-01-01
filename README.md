# Brevqora

A responsive market intelligence frontend with market charts, news, local profiles and a paper-trading workspace.

## Run locally

~~~bash
npm install
npm run dev
~~~

Open the URL printed by Vite. To build and preview the output

~~~bash
npm run build
npm run preview
~~~

The build also generates standalone.html. Open index.html for the self-contained preview. Direct-file mode uses illustrative prices and cannot access the news service.

## Market data

The Vite development and preview servers use FINNHUB_NEWS_API_KEY from .env.local for quotes and news. Quotes refresh every 15 seconds. The browser retains up to 240 recorded snapshots per symbol. Rankings cover the included stocks and ETFs. Historical ranges depend on available snapshots.

Public quote and news requests use short-lived caches, shared in-flight requests and bounded retries. The markets and news views use virtual scrolling.

## Accounts and trading

Sign in using a local profile to open the workspace. Demo mode starts with $100,000 in virtual cash. Hold the order button for one second to simulate an order. Positions and activity stay on the device.

Real mode displays a zero balance. Add money presents bank transfer, debit card and digital wallet options. Payment processing and brokerage services are not connected. Local profile selection does not authenticate an identity.

## Local checks

~~~bash
npm run build
npm run preview:graceful
~~~

With the preview running in another terminal

~~~bash
npm run benchmark
npm run uptime -- --once
~~~

The benchmark targets the local preview HTML by default. The uptime command reports availability. See [pre-production status](docs/pre-production.md) for coverage and remaining infrastructure work.

## Project structure

- src/pages — application views
- src/components — charts, navigation, forms and shared UI
- src/data — market data, caching and local profile state
- src/styles — theme and responsive styles
- public — brand artwork
- scripts — build, preview and local checks
- docs — project notes

## Stack

React, TypeScript, Vite, Tailwind CSS, Bklit UI, Coss UI primitives and Lucide React.

See [about.md](about.md) for project state and changelog.

## License

MIT. See [LICENSE](LICENSE).