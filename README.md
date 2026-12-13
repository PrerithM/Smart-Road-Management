<div align="center">

<img src="./brand/pothole-tracker-horizontal.svg" alt="Smart Road Management — Pothole Tracker" width="440" />

### Smarter Road Maintenance, Right at Your Fingertips.

**An AI-Powered Road Intelligence, Accountability & Municipal Performance Platform.**

[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Cloudflare D1 & R2](https://img.shields.io/badge/Cloudflare-D1%20%26%20R2-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/d1/)
[![Google Gemini](https://img.shields.io/badge/Google-Gemini%20Vision-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev/)

[Live Application](https://smartroadmanagement.prerith.dev) · [Public Road Map](https://smartroadmanagement.prerith.dev/map) · [Contractor Ratings](https://smartroadmanagement.prerith.dev/contractors) · [City Operations Dashboard](https://smartroadmanagement.prerith.dev/dashboard)

</div>

---

**Pothole Tracker — From Reporting Road Problems to Holding Road Maintenance Accountable.**

The biggest challenge in urban road maintenance is rarely a lack of cameras, forms, or asphalt. It is a lack of transparency, traceable responsibility, measurable performance, and long-term accountability.

Pothole Tracker is an accountability system supported by AI and edge infrastructure—connecting **citizens** who experience road hazards, **vision AI** that turns photographs into structured damage data, **municipal authorities** who verify and schedule repairs, **contractors** responsible for assigned road corridors, and **the public** who can monitor road conditions and maintenance performance over time.

---

## The Problem: Potholes Are an Accountability Problem

> *"When responsibility is difficult to trace and performance is difficult to measure, accountability becomes difficult to enforce."*

Cities around the world already have helplines, complaint portals, and repair crews—yet the same craters reappear on the same streets season after season. Why?

- **Isolated complaints vanish into silos:** A citizen submits a photo or calls a hotline, receives a ticket number, and rarely sees whether the issue was verified, scheduled, or resolved.
- **No clear line of ownership:** When a road fails, it is often unclear to the public which contractor built or maintains that stretch, making responsibility hard to trace.
- **Volume-based metrics reward the wrong behavior:** Measuring maintenance solely by *the number of potholes filled* treats symptoms rather than durability. A crew that patches the same junction three times in a year looks busy on paper while road quality deteriorates.
- **Repair quality goes unmeasured:** Without longitudinal records tying hazards to road segments and contractors, durable repairs and shoddy patches look identical in aggregate reports.

---

## The Vision: Continuous Infrastructure Accountability

Pothole Tracker shifts road management from reactive complaint triage to continuous, public infrastructure accountability built on five core principles:

1. **Every road problem should have a location** — anchored to exact coordinates and street context rather than vague descriptions.
2. **Every report should have an identifiable owner** — linked to the road segment and maintenance contractor responsible for that corridor where mapping data exists.
3. **Every repair should have a verifiable outcome** — tracked through an auditable timeline from initial report to completion.
4. **Every responsible contractor should have a measurable performance record** — evaluated on responsiveness, resolution consistency, and long-term road health.
5. **Every citizen should have access to meaningful public information** — turning everyday commuters into informed participants in how public infrastructure is maintained.

---

## How the Platform Works

Pothole Tracker turns a citizen's roadside observation into structured municipal intelligence in seconds:

1. **Citizen Report:** A commuter uploads or captures a road photo at `/report` using GPS, image EXIF metadata, or a manual map pin, optionally adding a note and email for updates. Nearby open reports within 35 meters are surfaced to prevent duplicates and allow citizen upvotes.
2. **AI Vision Assessment:** **Google Gemini Vision** (with **Cloudflare Workers AI** fallback) verifies that the image depicts a road surface and counts visible potholes across **Low**, **Medium**, and **High** severity.
3. **Severity & PSI Scoring:** The platform assigns an overall severity (`Low`, `Medium`, `High`) and computes a **Pothole Severity Index (PSI)** impact score (`3×low + 14×medium + 32×high`).
4. **Segment & Contractor Mapping:** Where road-segment mapping is available, the report is automatically matched to the nearest corridor and its assigned contractor.
5. **Municipal Triage & Lifecycle Tracking:** City administrators review submissions in the authenticated operations dashboard (`/dashboard`), verify damage, schedule crews, and update status through a clear four-stage lifecycle:

```mermaid
flowchart LR
    A["1. Reported<br/>Citizen photo + GPS + AI PSI"] --> B["2. Verified<br/>Municipal review & triage"]
    B --> C["3. Scheduled<br/>Crew & contractor assigned"]
    C --> D["4. Fixed<br/>Repair completed & logged"]
    D -.-> E["Email update via Resend<br/>& Contractor score recalculated"]
```

6. **Public Visibility:** Every stage change is recorded in an immutable report timeline, visible to the public at `/track` and on the live severity map at `/map`.

---

## The Accountability Model

Reporting and patching potholes is only the first half of the loop. Lasting road quality requires **road-segment ownership** and **measurable contractor performance**.

### Current Implementation: Dynamic AAA-to-C Contractor Ratings

In the current platform, road corridors (`road_segments`) are mapped to responsible maintenance firms (`contractors`). Every time a report is created or updated, the contractor's score (0–100) and **9-tier PSI Grade (`AAA` through `C`)** are recalculated dynamically and published on `/contractors`:

```
Score = 100 − (9 × open High-severity reports) − (2.5 × total open reports) − (3 × max(0, avg repair days − 2)) + (8 × resolution rate)
```

| Grade Tier | Meaning | Signal |
| :--- | :--- | :--- |
| **`AAA` · `AA` · `A`** | Exceptional to Good | Fast turnaround, minimal open high-severity backlog |
| **`BBB` · `BB` · `B`** | Adequate to Poor | Growing backlog or slower-than-target resolution |
| **`CCC` · `CC` · `C`** | Very Poor to Failed | Persistent unresolved hazards and slow repair cycles |

### Proposed Evolution: Quality-Weighted Accountability & Incentives

> [!IMPORTANT]
> **Implemented vs. Envisioned:** The current application computes live `AAA`–`C` scores from open-report severity, backlog, average resolution days, and resolution rate using seeded corridor data. The broader quality indicators and procurement mechanisms below represent the **proposed accountability model**—the platform does **not** currently control municipal tenders, contractor payments, or procurement decisions.

Why stop at speed and ticket counts? **A contractor completing more repairs should not automatically receive a better rating if those repairs repeatedly fail.**

As the accountability model matures, contractor evaluation is designed to incorporate richer, durability-focused indicators:

- **Response time:** How quickly reported hazards are acknowledged and scheduled.
- **Resolution rate:** Proportion of assigned hazards brought to verified completion.
- **Repair quality:** Independent or photo-assisted verification that a patch meets structural standards.
- **Repair recurrence:** Penalizing repeat failures at the same coordinates within a warranty window.
- **Maintenance consistency:** Sustained corridor health across seasons, especially during monsoons.
- **Verified public feedback:** Citizen confirmations and post-repair condition reports.

> *"When quality is measured and rewarded, organisations have a stronger incentive to invest in quality."*

Over time, transparent performance records could inform municipal governance—subject to applicable public procurement rules—through:

- **Performance-based contractor recognition** on public civic scorecards.
- **Procurement and tender evaluation** informed by historical durability rather than lowest bid alone.
- **Contract renewal decisions** grounded in verifiable corridor outcomes.
- **Additional supervision** and targeted audits for consistently underperforming contractors.
- **Performance-linked incentives** or warranty holdbacks tied to sustained road quality.

---

## Why the Public Dashboard Matters

Public transparency changes the dynamic between citizens, municipal authorities, and contractors. When road condition data is open rather than locked inside internal ticket queues, everyone operates from the same source of truth.

Through the public interfaces (`/map`, `/track`, `/contractors`), citizens can already explore reported hazards by severity, track individual report timelines, upvote duplicate reports, and inspect contractor ratings. Over time, expanding this public layer enables communities to:

- Monitor repair progress across neighborhoods in real time.
- Identify recurring problem corridors and chronic drainage or paving failures.
- Observe longitudinal maintenance histories before and after repairs.
- Understand contractor performance on the streets they travel every day.
- Contribute to a shared, citywide picture of road health.

**Long-Term Vision:** Road-condition intelligence should be as accessible as live traffic data. In the future, standardized road-health feeds could integrate with navigation platforms and mobility services to route commuters around severe hazards and alert municipal teams to emerging surface stress—though no external navigation integrations exist today.

---

## What Makes This Different?

| Traditional Approach | Pothole Tracker |
| :--- | :--- |
| Isolated complaints | Structured road intelligence |
| Unclear responsibility | Road-segment ownership |
| Limited progress visibility | Trackable maintenance lifecycle |
| Repair-count-based evaluation | Performance-based evaluation |
| Fragmented information | Public dashboard |
| Reactive maintenance | Potential for preventive maintenance |

---

## Technology and Architecture

Pothole Tracker is built on a serverless edge architecture designed for low-latency civic reporting, zero-maintenance scaling, and low operating cost.

### Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (static export), React 19, Tailwind CSS v4, Leaflet, Lucide Icons |
| **Edge API & Routing** | Cloudflare Workers (`src/index.js`) |
| **Database & Object Storage** | Cloudflare D1 (SQLite) & Cloudflare R2 (`pothole-images`) |
| **AI Vision** | Google Gemini Vision API (`gemini-3.5-flash-lite`) with Cloudflare Workers AI (`@cf/llava-hf/llava-1.5-7b-hf`) fallback |
| **Notifications & Security** | Resend (transactional email updates), Cloudflare Turnstile, IP-hashed rate limiting |

### System Architecture

```mermaid
flowchart TB
    Citizen["Citizen / Commuter<br/>/report · /map · /track · /contractors"] --> Worker
    Admin["Municipal Ops Team<br/>/dashboard"] --> Worker

    subgraph Edge["Cloudflare Edge"]
        Worker["Cloudflare Worker<br/>src/index.js (API + Static Assets)"]
        Assets["Static Frontend<br/>web/out (Next.js 16 Export)"]
        D1[("Cloudflare D1<br/>reports · contractors · segments · timeline")]
        R2[("Cloudflare R2<br/>Road Photos")]
        WAI["Cloudflare Workers AI<br/>LLaVA Fallback"]
        Worker --- Assets
        Worker <--> D1
        Worker <--> R2
        Worker -.->|Fallback| WAI
    end

    Worker -->|Primary Vision Analysis| Gemini["Google Gemini Vision API"]
    Worker -->|Bot Protection| Turnstile["Cloudflare Turnstile"]
    Worker -->|Status Emails| Resend["Resend Email API"]
```

### Project Structure

```text
.
├── brand/                  # Brand guidelines, SVG logos, and icon exports
├── docs/                   # Design documentation and visual assets
├── scripts/                # Test data generators and KV-to-D1 migration scripts
├── src/
│   ├── index.js            # Cloudflare Worker router, auth, rate limiting, and API handlers
│   ├── api.js              # Gemini Vision primary analysis & Workers AI fallback
│   ├── db.js               # D1 queries, PSI/severity logic, segment matching, contractor scoring
│   └── email.js            # Resend confirmation and status-update emails
├── tests/
│   ├── bot.test.mjs        # Unit & Worker API tests with mock D1
│   └── e2e-db.test.mjs     # End-to-end integration tests against local D1 & R2
├── web/
│   ├── src/app/            # Next.js App Router pages (/, /report, /map, /track, /contractors, /dashboard)
│   ├── src/components/     # Shared UI, Leaflet InteractiveMap, navigation, badges
│   └── src/lib/            # API client, grade metadata, image compression & EXIF GPS utils
├── schema.sql              # Cloudflare D1 SQLite schema
├── seed.sql / seed-100.sql # Sample contractors, corridors, and seed reports
├── wrangler.toml           # Cloudflare Workers, D1, R2, AI, and static assets config
└── .dev.vars.example       # Template for local development secrets
```

---

## Project Roadmap

The platform is designed to evolve across five stages:

1. **Stage 1 — Citizen-Powered Reporting *(Implemented)*:** Frictionless photo reporting, EXIF/GPS pinning, duplicate detection, AI severity/PSI classification, and email tracking.
2. **Stage 2 — Public Transparency *(Implemented)*:** Live public hazard map, individual report lifecycle timelines, and open contractor scorecards.
3. **Stage 3 — Contractor Performance & Accountability *(In Progress / Seeded)*:** Automated road-segment mapping, dynamic `AAA`–`C` ratings, and municipal triage workflows—expanding next to full citywide corridor GIS boundaries and recurrence tracking.
4. **Stage 4 — Performance-Driven Maintenance Incentives *(Planned)*:** Quality-weighted scoring, warranty-period recurrence penalties, and audit trails designed to support municipal tender and contract evaluations.
5. **Stage 5 — Citywide Road Intelligence & Predictive Maintenance *(Envisioned)*:** Longitudinal pavement degradation analytics, monsoon-stress forecasting, and open data feeds for navigation and urban planning platforms.

---

## Impact and Closing Statement

<div align="center">
<img src="./docs/assets/world.png" alt="Connected Urban Road Network" width="320" />
</div>

When road maintenance becomes visible and measurable, cities gain more than a map of potholes—they gain a feedback loop for better public infrastructure:

- **Faster identification and prioritisation** of high-severity hazards before they cause vehicle damage or accidents.
- **Transparent maintenance processes** that replace opaque ticket numbers with public timelines.
- **Stronger incentives for repair durability** and reduced recurrence of failed patches.
- **Clearer contractor performance records** to support accountable municipal oversight.
- **Greater citizen participation** and safer, more reliable everyday travel.

> **We are not just trying to identify potholes. We are working towards a future where maintaining good roads becomes measurable, expected and rewarded.**

---

## Developer Guide

### Prerequisites

- **Node.js** (v20 or later recommended) and **npm**
- **Cloudflare account** (required only for remote D1/R2 provisioning and production deployment; local development runs via Wrangler)

### 1. Installation

Install dependencies for both the root Worker workspace and the Next.js frontend:

```bash
npm install
npm --prefix web install
```

### 2. Environment Variables

Copy `.dev.vars.example` to `.dev.vars` at the repository root:

```bash
cp .dev.vars.example .dev.vars
```

Configure the variables in `.dev.vars`:

| Variable | Required | Description |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Recommended | Google Gemini API key for primary road-image analysis. If omitted in local dev, the Worker falls back to Workers AI (if bound) or a safe local default. |
| `DASHBOARD_PASSWORD` | Recommended | Password for `/login` and `/dashboard` admin operations (defaults to `pothole-admin-2026` in local dev if unset). |
| `TURNSTILE_SECRET_KEY` | Optional | Cloudflare Turnstile secret for bot protection on `POST /api/reports`. Verification is skipped when empty in local dev. |
| `RESEND_API_KEY` | Optional | Resend API key for citizen confirmation and status-update emails. Email sending is skipped when empty. |

Non-secret configuration (`CITY_NAME`, `PUBLIC_APP_URL`, `EMAIL_FROM`, and D1/R2/AI bindings) is defined in `wrangler.toml`.

### 3. Local D1 Database Initialization

Initialize the local Cloudflare D1 SQLite database using `schema.sql`:

```bash
npx wrangler d1 execute pothole-tracker-db --local --file=./schema.sql
```

*(Optional)* Load sample contractors, Bengaluru road corridors, and demo reports:

```bash
npx wrangler d1 execute pothole-tracker-db --local --file=./seed.sql
```

### 4. Build & Local Development

Build the static Next.js frontend into `web/out` (which the Cloudflare Worker serves via `[assets]` in `wrangler.toml`):

```bash
npm --prefix web run build
```

Run the full-stack application locally (Cloudflare Worker + D1 + R2 + static frontend):

```bash
npm run dev
```

If you are iterating solely on frontend UI components and want Next.js hot-reload on port `3000`:

```bash
npm --prefix web run dev
```

### 5. Testing & Linting

Run the Worker unit/mock-D1 test suite:

```bash
npm test
```

Run end-to-end integration tests against a local D1 and R2 instance via Wrangler:

```bash
npm run test:e2e
```

Run frontend linting:

```bash
npm --prefix web run lint
```

### 6. Production Deployment & Secrets

1. **Initialize the remote D1 database** (first-time setup):

   ```bash
   npx wrangler d1 execute pothole-tracker-db --remote --file=./schema.sql
   ```

2. **Set production secrets** in Cloudflare Workers:

   ```bash
   npx wrangler secret put GEMINI_API_KEY
   npx wrangler secret put DASHBOARD_PASSWORD
   npx wrangler secret put TURNSTILE_SECRET_KEY
   npx wrangler secret put RESEND_API_KEY
   ```

3. **Build the frontend and deploy the Worker**:

   ```bash
   npm --prefix web run build
   npm run deploy
   ```
