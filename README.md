<div align="center">

<img src="./brand/pothole-tracker-horizontal.svg" alt="Pothole Tracker" width="420" />

**AI-Powered Road Hazard Reporting & Municipal Accountability Platform**

[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Cloudflare D1](https://img.shields.io/badge/Cloudflare-D1-F38020?logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/d1/)
[![Cloudflare R2](https://img.shields.io/badge/Cloudflare-R2-F38020?logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/r2/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-Vision%20AI-8E75C2?logo=google&logoColor=white)](https://ai.google.dev/)

</div>

---

## Overview

**Smart Road Management (Pothole Tracker)** is a serverless civic-tech platform for reporting, triaging, and resolving road surface hazards. Citizens submit geotagged road photos through a web interface, which are analyzed by **Google Gemini Vision AI** to quantify damage and compute a standardized **Pothole Severity Index (PSI)**.

Reports are mapped to responsible road segments and contractors, tracked through a four-stage lifecycle (`Reported` -> `Verified` -> `Scheduled` -> `Fixed`), and surfaced in an interactive municipal operations dashboard.

## Architecture

```mermaid
sequenceDiagram
    actor Citizen
    participant Web as Next.js Web App (Cloudflare Assets)
    participant Worker as Cloudflare Worker (src/)
    participant Gemini as Google Gemini Vision AI
    participant D1 as Cloudflare D1 (SQLite)
    participant R2 as Cloudflare R2
    participant Resend as Resend Email

    Citizen->>Web: Upload road photo & GPS location
    Web->>Worker: POST /api/reports
    Worker->>Gemini: Analyze road surface & count potholes
    Gemini-->>Worker: Severity (High/Medium/Low) & PSI
    Worker->>R2: Store hazard image
    Worker->>D1: Persist report, timeline & contractor impact
    Worker->>Resend: Send confirmation email (optional)
    Worker-->>Web: Return report ID & analysis
```

## Key Features

- **AI-Powered Damage Quantification**: Uses Google Gemini Vision AI (with Cloudflare Workers AI fallback) to detect road surfaces, count potholes by severity (`Low`, `Medium`, `High`), and calculate a **Pothole Severity Index (PSI)**.
- **Interactive Map & Public Tracker**: Built with Next.js 16, React 19, Tailwind CSS v4, and Leaflet for browsing active hazards, upvoting reports, and viewing resolution timelines.
- **Contractor Accountability**: Links reports to road segments and contractors in Cloudflare D1, dynamically updating contractor ratings (`AAA` through `C`) and resolution metrics.
- **Municipal Operations Dashboard**: Password-protected admin workflow for verifying, scheduling, and marking reports as fixed, with automated status update emails via Resend.
- **Edge-Native Storage & Security**: Uses Cloudflare D1 for relational data, Cloudflare R2 for image storage, IP-based rate limiting, and optional Cloudflare Turnstile verification.

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Next.js 16 (Static Export), React 19, Tailwind CSS v4, Leaflet |
| **Backend** | Cloudflare Workers (`src/index.js`, `src/api.js`) |
| **Database** | Cloudflare D1 (`schema.sql`, `src/db.js`) |
| **Object Storage** | Cloudflare R2 (`POTHOLE_R2`) |
| **AI Vision** | Google Gemini API & Cloudflare Workers AI (`AI` binding) |
| **Email & Security** | Resend (`src/email.js`), Cloudflare Turnstile |

## Project Structure

```text
.
├── brand/              # Brand guidelines and SVG logo assets
├── docs/               # Documentation and visual assets
├── scripts/            # Utility scripts
├── src/                # Cloudflare Worker backend (API, D1 queries, email)
├── tests/              # Bot and end-to-end database tests
├── web/                # Next.js frontend application (exports to web/out/)
├── schema.sql          # Cloudflare D1 database schema
├── seed.sql            # Sample seed data
├── seed-100.sql        # Extended 100-record seed dataset
└── wrangler.toml       # Cloudflare Workers, D1, R2, AI, and Assets config
```

## Getting Started

### Prerequisites

- Node.js 20+
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/) (`npm install` includes it as a dev dependency)
- A [Google Gemini API key](https://aistudio.google.com/)

### 1. Install Dependencies

```bash
npm install
cd web && npm install && cd ..
```

### 2. Configure Environment Variables

Copy `.dev.vars.example` to `.dev.vars` and fill in your credentials:

```bash
cp .dev.vars.example .dev.vars
```

```env
GEMINI_API_KEY="your_gemini_api_key_here"
DASHBOARD_PASSWORD="your_secure_dashboard_password"
TURNSTILE_SECRET_KEY=""
RESEND_API_KEY=""
```

> [!NOTE]
> `TURNSTILE_SECRET_KEY` and `RESEND_API_KEY` are optional for local development.

### 3. Initialize Local D1 Database

Apply the schema and seed data to your local D1 instance:

```bash
npx wrangler d1 execute pothole-tracker-db --local --file=./schema.sql
npx wrangler d1 execute pothole-tracker-db --local --file=./seed.sql
```

### 4. Build Frontend & Run Locally

Build the static Next.js export into `web/out/` and start the Cloudflare Worker dev server:

```bash
cd web && npm run build && cd ..
npm run dev
```

> [!TIP]
> For frontend-only hot-reloading, run `npm run dev` inside `web/` on port `3000`.

## Testing & Deployment

Run the test suite:

```bash
npm test
npm run test:e2e
```

Deploy to Cloudflare Workers (ensure `web/out/` is freshly built first):

```bash
cd web && npm run build && cd ..
npm run deploy
```

> [!IMPORTANT]
> Before your first production deployment, apply `schema.sql` to your remote D1 database (`--remote`) and set production secrets using `npx wrangler secret put <KEY>`.
