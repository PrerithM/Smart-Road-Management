# Project Documentation: AI-Powered Pothole Tracker

## TOPIC

**AI-Powered Pothole Tracker & Analytical Dashboard**

---

## OBJECTIVE

To develop an automated, community-driven road hazard reporting system that allows citizens to report potholes via WhatsApp, automatically analyzes their severity using Cloudflare AI, and aggregates reports into a web-based dashboard for municipal maintenance scheduling.

---

## INTRODUCTION

The **Pothole Tracker** is a serverless web application designed to simplify public infrastructure reporting. Utilizing the Cloudflare ecosystem (Workers, KV, R2, and Workers AI), the application acts as a WhatsApp bot that receives pothole images and locations. The system automatically classifies the road damage and assigns a Pothole Severity Index (PSI) score, making it easier for public works departments to prioritize repairs.

---

## PROBLEM STATEMENT

Traditional municipal reporting channels (web portals, phone calls, or emails) suffer from several bottlenecks:

1. **High Friction**: Citizens rarely take the time to log into complex portals.
2. **Subjective Assessment**: Reports lack standardized severity metrics.
3. **Inefficient Scheduling**: Public works teams struggle to prioritize repairs due to a lack of structured data.

---

## SOLUTION

A conversational bot deployed on WhatsApp linked to an automated processing pipeline:

- **WhatsApp Webhook**: Low-friction user interface where citizens send photos and GPS locations.
- **AI Classification**: Instantly calculates the Pothole Severity Index (PSI) and grades the road quality.
- **Web Dashboard**: An interactive, real-time map and list view for city managers to view, filter, and resolve issues.

---

## SYSTEM ARCHITECTURE & DATA FLOW

*(Equivalent to Circuit Explanation)*

```mermaid
sequenceDiagram
    actor User as Citizen (WhatsApp)
    participant WA as WhatsApp API
    participant CW as Cloudflare Worker
    participant AI as Cloudflare AI (LLaVA/ResNet)
    participant KV as Cloudflare KV (Database)
    participant R2 as Cloudflare R2 (Image Storage)
    actor Admin as City Manager (Dashboard)

    User->>WA: Sends Pothole Photo & Location
    WA->>CW: Forwards Event Webhook (POST)
    CW->>R2: Uploads Image Binary
    CW->>AI: Analyzes Image for PSI Score
    AI-->>CW: Returns Damage Severity & Quality Grade
    CW->>KV: Saves Report Metadata & Coordinates
    CW->>WA: Replies to citizen with Severity & Confirmation
    Admin->>CW: Requests Dashboard (GET /dashboard)
    CW->>KV: Fetches All Active Reports
    KV-->>Admin: Renders HTML/JS Dashboard with Map Pins
```

### Flow Breakdown

1. **Ingress**: The user submits a photo and coordinates to the WhatsApp business number.
2. **Storage**: The image is saved directly to a Cloudflare R2 bucket.
3. **AI Evaluation**: The image is sent to Cloudflare AI to detect road hazards and assign a severity grade (e.g., from AAA to C/Failed).
4. **Persistency**: The status, location, timestamp, and R2 image URLs are stored in Cloudflare KV.
5. **Dashboard Visualization**: Admin users access a dashboard that renders active reports dynamically.

---

## TECH STACK & INFRASTRUCTURE

*(Equivalent to Components Used)*

- **Cloudflare Workers (Runtime)**: Executes the serverless backend, routes API requests, and handles the WhatsApp webhook.
- **Cloudflare KV (Key-Value Store)**: Stores pothole metadata (JSON reports, user sessions, coordinates).
- **Cloudflare R2 (Object Storage)**: Holds the uploaded road images.
- **Cloudflare Workers AI**: Runs local machine learning inference models to analyze road images.
- **WhatsApp Business API**: The channel through which the application interacts with users.
- **Google Maps API / LeafletJS**: Used on the Dashboard front-end for map visualization.

---

## CONTRACTOR ACCOUNTABILITY & RATING SYSTEM

To hold companies accountable for the quality of their work, the system maps road segments to the contractors who laid or maintained them. When a pothole report is validated:
1. The contractor responsible for the reported road segment is identified via geographical zoning.
2. The contractor's overall quality score is degraded according to the severity grade of the road.
3. This rating is utilized in future public tenders and biddings to deprioritize underperforming contractors.

### Contractor Rating Scale:
The contractor rating tracks the road's Pothole Severity Index (PSI) quality grades:
*   **AAA** (Exceptional) to **A** (Good): High priority/preferred status for future contracts.
*   **BBB** (Adequate) to **B** (Poor): Normal standing with warning states.
*   **CCC** (Very Poor) to **C** (Failed): Penalty applied; lowest priority or blacklisted for subsequent public bids.

---

## FUTURE ADVANCEMENTS

- **Contractor Accountability Integration**: Correlating GPS location data with municipal land registries/contractor records to automatically penalize the contractor's rating index (from AAA to C) upon pothole discovery.
- **Automated Routing**: Integration with navigation APIs (e.g., Google Maps) to automatically design optimal routes for repair trucks.
- **Multi-Platform Support**: Expanding the bot to other channels like Telegram, SMS, or Discord.
- **Advanced Computer Vision**: Developing a custom object-detection model specifically fine-tuned to classify different classes of cracks (alligator cracking, block cracking, potholes).
- **Automated Ticketing**: Connecting to existing government work order systems (like Cityworks).

---

## PRO'S

1. **Low Friction**: Using WhatsApp ensures high adoption rates.
2. **Serverless & Cost-Effective**: Powered entirely by serverless technology, costing virtually zero during idle times.
3. **Real-time Prioritization**: The PSI grade provides instant insight into which road hazards are critical.
4. **Auto-localization**: Grabbing coordinates directly from WhatsApp ensures precise mapping coordinates.

---

## CON'S

1. **Connectivity Dependent**: Requires active mobile data or cellular network coverage for reporting.
2. **Image Quality Vulnerability**: Low lighting (nighttime reporting) or blurry images can reduce AI classification accuracy.
