# Brevqora project state

## Overview

Brevqora is a responsive market intelligence frontend with a public market explorer, news updates, local profiles, a signed-in paper-trading dashboard and a real-account funding interface.

## Design and tokens

The supplied logo is in `public/logo.svg`, with a generated PNG for display. The full-bleed landing background uses `public/lightmode_bg.svg` and `public/darkmode_bg.svg` with theme-specific scrims. The original SVG artwork retains its own shading.

Light mode uses white and pale surfaces, navy text and royal-blue actions. Dark mode uses dark panels, cyan actions and higher-contrast market values. Plus Jakarta Sans handles headings, Inter handles body copy and JetBrains Mono handles financial figures. Shared colors live in `src/styles/theme.css`. Spacing, radius and motion tokens live in `src/styles/workspace.css`.

Desktop navigation centers page links. Phone search sits inside the menu. The interface supports keyboard search, chart price inspection, arrow-key instrument selection, click feedback, smooth scrolling, route scroll restoration and reduced-motion preferences.

## Stack and structure

React, TypeScript, Vite, Tailwind CSS, Bklit UI, Coss UI primitives and Lucide React.

- `public/` contains the supplied artwork.
- `src/components/` contains navigation, chart, form and interaction components.
- `src/pages/` contains the landing, markets, updates, profile and trading views.
- `src/data/` contains market fixtures, quote state and local profile storage.
- `src/styles/` contains theme tokens and responsive styles.
- `scripts/` contains build and standalone generation helpers.
- `vite.config.ts` serves the configured quote and news endpoints.

## Data and demo behavior

The Vite development and preview servers use `FINNHUB_NEWS_API_KEY` in `.env.local` for Finnhub quotes and news. The key is configured locally. No API-key entry controls are shown.

Quotes refresh every 15 seconds. The server records snapshots, and the browser retains up to 240 points per symbol. Charts show actual recorded values when connected. Finnhub returned 403 for historical candles on the supplied plan, so historical ranges show only available snapshots. Illustrative prices are used when the service is unavailable.

The signed-in workspace offers Demo and Real modes. Demo starts with $100,000 in virtual cash. Hold the order button for one second to simulate an order. Positions, cash and history stay on the device. Real displays a zero balance. Add money offers bank transfer, debit card and digital wallet selection. Payment processing and brokerage integration are not connected, so no funds or orders can be submitted.

Local profiles store a full name, display name, email, experience and goal on the device. Local sign-in selects the saved profile by email. Identity authentication is unimplemented.

## Build and deployment

Run `npm install` and `npm run dev` for the connected experience. Run `npm run build` to generate production output and `standalone.html`. Open `index.html` to use the standalone preview with illustrative prices.

Static hosting needs equivalent server endpoints at `/api/quotes` and `/api/updates` for connected data. Direct-file mode cannot run these endpoints.

## Verification

The configured quote endpoint returned 10 symbols and accumulated a second snapshot on the next poll. The news endpoint returned 24 articles. Desktop dashboard, landing layout and phone menu placement were reviewed in the browser. Quote history is limited to recorded snapshots.

## Changelog



- 2027-01-01 — Established the React, TypeScript, Vite and Tailwind frontend and initial design system.
- 2027-01-01 — Added the self-contained standalone HTML build for direct file opening.
- 2027-01-01 — Replaced the original mark with the supplied logo and added a lightweight generated PNG.
- 2027-01-01 — Added the full-bleed light landing design, 12-column grid, floating navigation, responsive spacing and motion treatments.
- 2027-01-01 — Added market rankings, interactive charts, Finnhub quote and news integration, streaming updates and loading states.
- 2027-01-01 — Added the local demo profile and paper-trading ticket, positions, history and reset.
- 2027-01-01 — Verified the production build and local browser interactions. Live data verification remains dependent on a Finnhub key.

- 2027-01-01 — Final build passed. The standalone script parses and embeds the logo, backdrop and fonts without external stylesheet assets.

- 2027-01-01 — Added Coss UI form, field and input primitives and installed Bklit UI charts.

- 2027-01-01 — Added shared search, expanding cards, Bklit showcase chart, hold confirmation and interaction feedback components.

- 2027-01-01 — Reworked the full-bleed hero and navigation, added contour artwork and expandable workflow and About sections.

- 2027-01-01 — Applied Coss form primitives to the demo profile and added a configurable server-side Finnhub news endpoint with a refreshed Updates view.

- 2027-01-01 — Expanded the paper trading dashboard with metrics, allocation, watchlist and activity tabs. Added hold-to-confirm orders and connected search results to market selection.

- 2027-01-01 — Connected the Bklit stylesheet and added the refinements stylesheet entry point.

- 2027-01-01 — Added responsive full-bleed styling, animated navigation search, expandable cards, dashboard layouts, Coss fields, shimmer transitions, elastic edge feedback and interaction particles.

- 2027-01-01 — Adjusted the news middleware types for the existing TypeScript setup and corrected elastic edge sizing.

- 2027-01-01 — Adapted Vite middleware request types to the project’s Node type availability.

- 2027-01-01 — Tuned Bklit charts to show price movement with actual-price tooltips and added rolling search prompts. Verified the supplied Finnhub key returns HTTP 200 outside the restricted sandbox.

- 2027-01-01 — Verified the Vite news endpoint returned 24 Finnhub articles, documented deployment requirements and recorded the final interaction refinements.

- 2027-01-01 — Replaced manual key entry with configured quote polling and timestamped, locally retained session snapshots. Finnhub historical candles returned 403.

- 2027-01-01 — Unified chart tooltips with actual price values and added a keyboard-operable price inspector.

- 2027-01-01 — Added persistent local demo profiles with name, email, experience and goals. Moved phone search into the navigation menu.

- 2027-01-01 — Added route scroll restoration, smooth anchor navigation and retryable quote error feedback.

- 2027-01-01 — Added the dashboard sidebar, consistent interactive market charts, keyboard selection and news retry states. Removed all manual API-key controls and simplified the landing preview labels.

- 2027-01-01 — Applied the supplied light and dark full-bleed SVG backgrounds, centered desktop navigation, refined dashboard panels and added shared spacing, contrast and motion tokens.

- 2027-01-01 — Corrected the quote cache TypeScript declaration after the build check.

- 2027-01-01 — Added pointer and keyboard click feedback and corrected illustrative intraday chart labels. Verified phone search placement and the desktop dashboard in the browser.

- 2027-01-01 — Updated the project state and README for automatic quotes, supplied backgrounds, local profiles and the revised dashboard. Verified two quote snapshots and responsive navigation.

- 2027-01-01 — Production and standalone builds passed. Vite reports a bundle-size warning.

- 2027-01-01 — Added shared workspace navigation, profile avatars and an in-workspace About view.

- 2027-01-01 — Simplified profile creation and added optional photo, contact and trading preference editing.

- 2027-01-01 — Connected dashboard navigation to workspace routes and retained the sidebar across signed-in views.

- 2027-01-01 — Routed signed-in views through the persistent workspace shell and redirected successful profile entry to the dashboard.

- 2027-01-01 — Added a responsive touch chart with price axes, touch and keyboard inspection, and animated quote values.

- 2027-01-01 — Connected the phone chart renderer to shared market views and preserved explicit market selections.

- 2027-01-01 — Added single-open inline market charts and Trade links on phones. Animated quote prices across market, dashboard and landing views.

- 2027-01-01 — Styled the persistent workspace, profile photo editor and responsive inline chart panels.

- 2027-01-01 — Kept the market list mounted during failed background refreshes so open phone charts remain in place.

- 2027-01-01 — Added a left-side workspace drawer on phones, keeping the current view behind navigation.

- 2027-01-01 — Kept workspace navigation consistent across market, news and About views in both guest and signed-in sessions.

- 2027-01-01 — Production and standalone builds passed. Phone chart switching, collapse and workspace navigation were verified in the browser.

- 2027-01-01 — Removed the mobile Workspace bar from Markets.

- 2027-01-01 — Adjusted phone dashboard card typography and wrapping, and shortened order confirmation labels to Hold to buy/sell.

- 2027-01-01 — Added a sharp-line trading chart variant with responsive height and shared pointer/keyboard inspection.
\
- 2027-01-01 — Added portfolio equity snapshots and an allocation donut based on actual paper-account balances.
\
- 2027-01-01 — Reorganized the trading workspace with sharp price charts, sampled price statistics, portfolio history, allocation and an order event table.
\
- 2027-01-01 — Aligned dashboard panels on a responsive grid, styled the allocation legend and event table, and placed recent orders in the default activity view.
\
- 2027-01-01 — Added sharp watchlist sparklines from available quote history or illustrative data, with compact phone sizing.

- 2027-01-01 — Production and standalone builds passed after the dashboard upgrade. The desktop dashboard layout was reviewed in the browser. Quote service was unavailable during review, so the preview used illustrative prices.
- 2027-01-01 — Restored the trading workspace with UTF-8 encoding and added accessible quantity step controls.
- 2027-01-01 — Joined the price chart and order ticket visually on phones, moved chart ranges above the plot and compacted ticket spacing. Desktop layout remains unchanged.
- 2027-01-01 — Verified the combined chart and order ticket at 390px in the browser. Production and standalone builds passed.
- 2027-01-01 — Added separate account-mode controls, a zero-balance real dashboard and a funding-method selection page. Payment processing is not connected.
- 2027-01-01 — Added signed-in workspace routing, account mode persistence and navigation that hides trading controls from guests.
- 2027-01-01 — Public market views now hide trade actions until sign-in. Landing and About links direct guests to sign-in.
- 2027-01-01 — Styled the account switcher, zero-balance view and responsive funding-method form with shared theme tokens.

- 2027-01-01 — Added a funding-provider availability notice and method-specific feedback.
- 2027-01-01 — Production and standalone builds passed. Browser checks confirmed signed-out routing, the demo balance, the real zero balance and funding options.
- 2027-01-01 — Added short-lived browser caching and shared in-flight requests for public market data, bounded retry backoff, server-side news caching, a measured virtual market list and a React error boundary. Quote requests already run in parallel on the server.
- 2027-01-01 — Virtualized responsive news rows and added a graceful preview runner, local benchmark and uptime monitor scripts.
- 2027-01-01 — Documented checklist coverage and infrastructure gaps in docs/pre-production.md. Production and standalone builds passed. The local HTML benchmark completed 160 requests with zero failures (8 concurrent clients, p50 14 ms, p95 33 ms). The one-shot uptime check passed.
- 2027-01-01 — Updated README with current setup, account modes, caching, virtual lists and local verification commands.
- Added the five-image Brevqora platform showcase.
