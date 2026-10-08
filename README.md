<div align="center">

<img src="./docs/assets/banner.png" alt="Pothole Tracker Bot Banner" width="480" />

# Pothole Tracker Bot

**AI-Powered Road Hazard Reporting via WhatsApp & Analytical Municipal Dashboard**

[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Google Gemini](https://img.shields.io/badge/Google%20Gemini-Vision%20AI-8E75C2?logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![WhatsApp Cloud API](https://img.shields.io/badge/WhatsApp-Cloud%20API-25D366?logo=whatsapp&logoColor=white)](https://developers.facebook.com/docs/whatsapp/cloud-api)
[![Leaflet](https://img.shields.io/badge/Leaflet-Map%20Dashboard-199900?logo=leaflet&logoColor=white)](https://leafletjs.com/)

</div>

---

## Overview

**Pothole Tracker Bot** is a serverless civic-tech solution that streamlines public infrastructure maintenance. Citizens report road damage by sharing a photo and GPS location directly through WhatsApp. 

The backend automatically:
1. Processes the image using **Google Gemini Vision AI** to quantify potholes by severity (low, medium, high).
2. Calculates a standardized **Pothole Severity Index (PSI)** and assigns a structural road quality grade (`AAA` through `C / Failed`).
3. Links the defect to the contractor responsible for the road segment, dynamically adjusting contractor accountability metrics.
4. Aggregates data in a real-time **Municipal Operations Dashboard** with interactive maps and resolution tracking.

---

## Architecture & Data Flow

```mermaid
sequenceDiagram
    actor Citizen as Citizen (WhatsApp)
    participant WA as WhatsApp Cloud API
    participant Worker as Cloudflare Worker
    participant Gemini as Google Gemini AI
    participant KV as Cloudflare KV Store
    actor CityAdmin as Municipal Staff (Dashboard)

    Citizen->>WA: Sends GPS Pin & Road Photo
    WA->>Worker: Webhook Event (POST /)
    Worker->>Gemini: Analyze Road Surface Image
    Gemini-->>Worker: Pothole Counts & Severity Breakdown
    Worker->>Worker: Compute PSI Score & Contractor Rating Impact
    Worker->>KV: Persist Report (Coordinates, PSI, Contractor, Status)
    Worker->>WA: Send Confirmation & Severity Report to Citizen
    CityAdmin->>Worker: Access Dashboard (GET /dashboard)
    Worker->>KV: Fetch All Active Incident Reports
    KV-->>CityAdmin: Render Interactive Map & Action Table
    CityAdmin->>Worker: Resolve Issue (POST /api/reports/resolve)
    Worker->>KV: Update Incident Status to Resolved
```

---

## Key Features

- **Zero-Friction Citizen Reporting**: No app installation or account sign-up. Citizens interact through everyday WhatsApp chats by dropping a location pin and snapping a photo.
- **Multimodal AI Damage Quantification**: Uses Google Gemini multimodal vision model (`gemini-3.1-flash-lite`) to classify potholes into `low`, `medium`, and `high` severity.
- **Pothole Severity Index (PSI)**: Standardized formula calculating severity per road segment:
  $$\text{PSI} = \frac{(W_{\text{low}} \times N_{\text{low}}) + (W_{\text{medium}} \times N_{\text{medium}}) + (W_{\text{high}} \times N_{\text{high}})}{\text{Road Length (m)}} \times 100$$
- **Contractor Accountability System**: Maps reported coordinates to responsible infrastructure contractors, degrading ratings for high-severity defects and influencing public tender eligibility.
- **Interactive Web Dashboard**: Built-in Leaflet map interface with severity color coding, filtering, and single-click resolution management.

<div align="center">
  <img src="./docs/assets/dashboard-preview.png" alt="Municipal Analytical Dashboard Preview" width="850" />
</div>

---

## Road Quality Grading Scale

Road distress is classified across standardized grades based on the calculated PSI:

| Grade | Quality Rating | Severity Range | Priority Action |
|:-----:|:--------------:|:--------------:|:----------------|
| **AAA** | Exceptional | $< 2$ | Routine inspection |
| **AA** | Excellent | $2 - 4.9$ | Monitored |
| **A** | Good | $5 - 9.9$ | Preventive maintenance |
| **BBB** | Adequate | $10 - 19.9$ | Maintenance backlog |
| **BB** | Speculative | $20 - 34.9$ | Scheduled patching |
| **B** | Poor | $35 - 49.9$ | Priority repair |
| **CCC** | Very Poor | $50 - 74.9$ | High-priority patching |
| **CC** | Extremely Poor | $75 - 99.9$ | Urgent hazard remediation |
| **C** | Failed | $\ge 100$ | Immediate emergency reconstruction |

---

## Tech Stack

- **Runtime**: [Cloudflare Workers](https://workers.cloudflare.com/) (Edge V8 serverless runtime)
- **Data Persistence**: [Cloudflare KV](https://developers.cloudflare.com/kv/) (Distributed low-latency key-value storage)
- **Storage**: [Cloudflare R2](https://developers.cloudflare.com/r2/) (Object storage for road imagery)
- **AI Vision Engine**: [Google Gemini AI API](https://ai.google.dev/) (Structured JSON response vision model)
- **Messaging Integration**: [Meta WhatsApp Cloud API](https://developers.facebook.com/docs/whatsapp/cloud-api)
- **Frontend / Visualization**: Vanilla JavaScript, CSS3, and [Leaflet.js](https://leafletjs.com/)

---

## Project Structure

```text
.
├── docs/
│   └── assets/                     # Visual assets & dashboard previews
├── Documentation/
│   ├── PROJECT_DOCUMENTATION.md    # Detailed technical specs & formulas
│   └── Pothole Tracker Documentation.pdf
├── src/
│   ├── api.js                      # Gemini AI multimodal prompt & schema
│   ├── dashboard.js                # HTML / CSS / Leaflet dashboard renderer
│   ├── db.js                       # Cloudflare KV data access methods
│   └── index.js                    # Worker entrypoint, WhatsApp webhook & router
├── test_bot.mjs                    # End-to-end integration and unit tests
├── wrangler.toml                   # Cloudflare Workers configuration & bindings
├── package.json                    # Project metadata and npm scripts
└── .dev.vars.example               # Template for local environment secrets
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or newer
- [Cloudflare Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/)
- A [Meta for Developers](https://developers.facebook.com/) app configured with WhatsApp Cloud API
- A [Google AI Studio](https://aistudio.google.com/) Gemini API key

### 1. Installation

Clone the repository and install development dependencies:

```bash
git clone https://github.com/PrerithM/Pothole-Tracker-Bot.git
cd Pothole-Tracker-Bot
npm install
```

### 2. Environment Configuration

Copy the sample environment variables:

```bash
cp .dev.vars.example .dev.vars
```

Edit `.dev.vars` with your respective credentials:

```ini
WHATSAPP_ACCESS_TOKEN="your_meta_system_user_access_token"
GEMINI_API_KEY="your_google_gemini_api_key"
```

Configure `wrangler.toml` with your WhatsApp phone number identifier, verify token, and Cloudflare KV namespace ID:

```toml
name = "pothole-tracker"
main = "src/index.js"
compatibility_date = "2024-04-03"

[vars]
WHATSAPP_PHONE_NUMBER_ID = "YOUR_PHONE_NUMBER_ID"
WHATSAPP_VERIFY_TOKEN = "your_chosen_verification_token"

[[kv_namespaces]]
binding = "POTHOLE_KV"
id = "YOUR_KV_NAMESPACE_ID"
```

> [!NOTE]
> Ensure `.dev.vars` is never checked into source control. It is ignored by default in `.gitignore`.

---

## Running Tests

The test suite validates webhook verification, WhatsApp message routing, state machine transitions, Gemini inference parsers, and dashboard resolution endpoints without making external network calls:

```bash
npm test
```

---

## Local Development

Start the Cloudflare Workers local emulation server:

```bash
npm run dev
```

The analytical dashboard will be accessible at `http://localhost:8787/dashboard`.

---

## Deployment

Deploy the worker to the Cloudflare global network:

```bash
npm run deploy
```

Set secret environment variables on the deployed worker:

```bash
npx wrangler secret put WHATSAPP_ACCESS_TOKEN
npx wrangler secret put GEMINI_API_KEY
```

> [!TIP]
> After deployment, configure the **Webhook URL** in the Meta WhatsApp App dashboard to `https://<your-worker>.<your-subdomain>.workers.dev` and match the **Verify Token** set in `wrangler.toml`.

---

## WhatsApp Interaction Guide

| Action | User Input | Bot Response |
|:---|:---|:---|
| **Start / Welcome** | `hi` or `hello` | Displays instructions on how to submit a pothole report. |
| **Help Menu** | `help` | Detailed guide on sending location pins and photos. |
| **Grade Reference** | `grades` | Explains the PSI grade ratings (`AAA` through `C`). |
| **Summary of Reports** | `report` | Lists active issues recorded under the user's phone number. |
| **Submit Incident** | Send **Location Pin** followed by a **Photo** | Confirms location, evaluates image with Gemini AI, stores incident, and returns PSI severity + contractor status. |

---

## API Endpoints

- **`GET /` or `GET /dashboard`**: Serves the municipal map and reporting dashboard.
- **`GET /api/reports`**: Returns a JSON array of all active and resolved reports.
- **`POST /api/reports/resolve`**: Marks a report as resolved. Accepts `{ "id": "<report_id>" }`.
- **`GET /` (with Hub params)**: WhatsApp webhook verification handshake.
- **`POST /`**: Ingests WhatsApp webhook event payloads.
