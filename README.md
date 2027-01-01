# Brevqora

A responsive market intelligence frontend with market charts, news, local profiles and a paper-trading workspace.

## Platform Showcase

Explore Brevqora's responsive interface across light mode, dark mode, and mobile devices.

### Landing Page — Light Mode

A clean market intelligence experience featuring interactive charts and a focused market overview.

![Brevqora Landing Light Mode](docs/images/landing_lightmode.png)

### Landing Page — Dark Mode

A high-contrast dark interface designed for comfortable market exploration.

![Brevqora Landing Dark Mode](docs/images/landing_darkmode.png)

### Trading Dashboard — Light Mode

A unified workspace featuring stock charts, portfolio analytics, watchlists, and paper-trading controls.

![Brevqora Dashboard Light Mode](docs/images/dashboard_lightmode.png)

### Trading Dashboard — Dark Mode

The complete trading workspace with a dark visual theme and clear financial data presentation.

![Brevqora Dashboard Dark Mode](docs/images/dashboard_darkmode.png)

### Mobile Trading Experience

A responsive trading interface with an interactive chart and compact order ticket, designed for smaller screens.

<p align="center">
  <img src="docs/images/dashboard_phone.png"
       width="340"
       alt="Brevqora Mobile Trading Dashboard">
</p>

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