# NetSpy — Browser Network Privacy Monitor

[![CI](https://github.com/aman5062/netspy/actions/workflows/ci.yml/badge.svg)](https://github.com/aman5062/netspy/actions/workflows/ci.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A Manifest V3 browser extension for developers and privacy-conscious users. It records a site's HTTP requests, finds personal data in them and scores the risk, all inside your browser.

![Site safety check showing a verdict, risk score and a suspicious link](docs/safety-check.png)

## Features

- **Request inspector**: live list of a site's requests, with search, type filters and copy as cURL
- **PII detection**: checks request bodies and headers for emails, credit cards, SSNs, JWTs, API keys and more
- **Site safety check**: a 0-100 risk score based on the personal data found, plus warnings for missing HTTPS, suspicious domains and risky links
- **Page metadata**: title, description, canonical URL, Open Graph and Twitter Card tags
- **Page health**: DOM size and depth, images without alt text and buttons without a name
- **API tester**: replay a captured request, edit it and see the response and timing
- **Dashboard**: the same tools for a site in a full-size tab
- **Settings**: turn recording, PII detection, phishing checks and desktop alerts on or off, or delete everything captured

## Tech Stack

- **Manifest V3** — Chrome/Firefox compatible
- **React + Vite** — popup and dashboard UI
- **TypeScript** — strict mode throughout
- **IndexedDB** (via `idb`) — local request history storage
- **pdf-lib** — PDF report generation
- **fast-check + vitest** — property-based and unit tests

## Status

Early version (0.1.0). JSON, CSV and PDF export is written and tested, but has no button in the interface yet.

## Getting Started

### Prerequisites

- Node.js 18+
- Chrome or Firefox (with MV3 support)

### Install & Build

```bash
npm install
npm run build
```

### Load in Chrome

1. Go to `chrome://extensions`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the `dist/` folder

### Development (watch mode)

```bash
npm run dev
```

Then reload the extension in `chrome://extensions` after each change.

### Run Tests

```bash
npm test
```

## Project Structure

```
src/
  background/       # Service worker — request interception pipeline
    index.ts
    filterLogic.ts  # Pure shouldProcessRequest() — testable
  content/          # Content script — reads page metadata, health and links
    index.tsx
    pageInfo.ts
  popup/            # Popup UI (React)
    App.tsx
    index.tsx
  dashboard/        # Dashboard UI (React)
    App.tsx
    index.tsx
  components/       # One component per tab
  siteSafety.ts     # Pure site verdict and warnings
  piiDetector.ts    # Pure PII detection — regex + Luhn
  riskScorer.ts     # Pure risk score computation
  storage.ts        # IndexedDB layer
  preferences.ts    # chrome.storage.local wrapper
  reportExporter.ts # JSON / CSV / PDF export
  types.ts          # Shared TypeScript types
  *.test.ts         # Unit tests
  *.property.test.ts # Property-based tests (fast-check)
public/
  manifest.json
  icons/
popup.html
dashboard.html
vite.config.ts
```

## Permissions Used

| Permission | Reason |
|---|---|
| `webRequest` | Intercept HTTP requests |
| `storage` | Persist preferences and risk scores |
| `tabs` | Get current tab URL for popup |
| `downloads` | Reserved for report downloads |
| `alarms` | Daily retention pruning |
| `notifications` | Optional: requested only if you turn on desktop alerts |
| `<all_urls>` | Monitor requests from any site |

## Privacy

Captured data stays in your browser: no telemetry and no remote backend. The extension only sends a request itself when you use the API Tester. Captured requests, including their bodies, are stored locally for up to 30 days.

## License

[MIT](LICENSE)
