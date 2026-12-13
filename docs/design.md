
# Pothole Tracker AI — Design System & Color Specification

> **Product Scope:** Unified visual system for both the **Product Website (`/`)** and the **Municipal Operations Dashboard (`/dashboard`)**, supporting seamless user-toggleable **Light Mode ("Daylight Field")** and **Dark Mode ("Night Command")** across Next.js (`web/`) and Cloudflare Worker (`src/`) surfaces.

---

## 1. Product Vision & Aesthetic Direction: *Civic Telemetry*

Pothole Tracker AI bridges two very different environments that share one pipeline:

1. **Citizens on mobile in outdoor sunlight** reporting road damage in 15 seconds via WhatsApp.
2. **Municipal engineers and auditors in operations centers** triaging GIS map pins, PSI grades (`AAA`–`C`), and 5-day repair SLAs.

Instead of splitting the product into disconnected visual worlds (a white marketing page with dark-navy islands, an indigo award block, and a permanently dark dashboard), **the entire application shares one unified design language** in both **Light** and **Dark** appearances:

- **Light Mode — *Daylight Field***: Crisp `#ffffff` canvas with subtle cool-slate section bands (`slate-50`), sunken input wells (`slate-100`), `1px` structural hairlines, and high-contrast slate-950 ink. Designed for outdoor mobile legibility, daylight inspections, and print/audit clarity.
- **Dark Mode — *Night Command***: Deep obsidian asphalt (`slate-950`) canvas with elevated charcoal panels (`slate-900`), raised hover/popover surfaces (`slate-800`), muted structural dividers (`slate-700`), and glare-controlled `slate-50`/`slate-300` typography. Designed for 24/7 command rooms, evening commuters, and dark GIS map tiles.
- **User-Controlled Switching**: Both `/` and `/dashboard` expose the same top-bar **Theme Toggle** (`Light` / `Dark`). Every section—including Hero, Field Walkthrough, PSI Grading Engine, Dashboard Showcase, Stakeholders, INSPIRE Award, FAQ, Footer, and the live Operations Dashboard—adapts coherently to the active theme rather than hardcoding mismatched section backgrounds.

### Visual Architecture Rules

1. **One color, one meaning**:
   - **Civic Cobalt (`cobalt`, `255°`)** owns *brand interaction*: primary CTA, active navigation/filter state, links, focus rings, and selected GIS map pins.
   - **Emerald (`emerald`, `152°`)** owns *resolved health*: `RESOLVED` SLA status, `Mark Fixed` confirmation, `Low` severity, and `AAA`–`A` PSI grades.
   - **Signal Amber (`amber`, `70°`)** owns *active caution*: `5D REMAINING` SLA countdowns, `Medium` severity, and `BBB`–`B` PSI grades.
   - **Hazard Crimson (`crimson`, `25°`)** owns *critical danger*: `High` structural defects, breached SLAs, and `CCC`–`C` PSI grades.
   - **WhatsApp Channel (`--color-channel-whatsapp`)** is isolated strictly to the external **"Use the Bot / Report on WhatsApp"** action so third-party channel branding never collides with app primary actions or `Success` status.
2. **One filled primary action per view**: Put `--color-accent-solid` on the single primary workflow CTA per view (e.g., *Explore Live Dashboard*); peer actions stay neutral outlined/ghost buttons (`--color-bg-surface` + `--color-border-default`).
3. **Never color alone**: Every severity indicator, PSI grade, map marker, chart slice, and SLA badge pairs color with an icon, letter code (`AAA`–`C`, `H`/`M`/`L`), or text label.
4. **Two-tier token discipline**: Components only reference **Semantic Role Tokens** (`--color-bg-*`, `--color-text-*`, `--color-border-*`, `--color-accent-*`, `--color-success-*`, `--color-warning-*`, `--color-danger-*`). Primitive ramp tokens (`--color-cobalt-600`, `--color-slate-900`) are never used directly in component styles. *(Because `--color-text-primary` holds text hierarchy, brand/primary interactive tokens use the `accent` namespace to prevent `primary` naming collisions.)*

---

## 2. Color Palette & Complete Ramps

All chromatic ramps (`cobalt`, `emerald`, `amber`, `crimson`) share identical OKLCH perceived lightness `L` step-for-step (`50`–`950`), hold constant OKLCH hue `H` end-to-end, step finely (`0.038–0.051` in `L`) across the light end (`50`–`200`), peak in chroma mid-ramp (`400`–`600`) using equal proportions (`55%–92%`) of each hue's sRGB gamut limit, and have **zero sRGB gamut clipping**.

### 2.1 Neutral — Asphalt Slate (`H ≈ 255°`, `C = 0.003–0.020`)

Reserve `#ffffff` separately for light `--color-bg-page`, `--color-bg-surface`, and `--color-text-on-accent`.


| Step  | Hex       | OKLCH (`L C H`)            | Light Mode Role                                                 | Dark Mode Role                                                 |
| ------- | ----------- | ---------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------- |
| `50`  | `#f7f9fb` | `oklch(0.981 0.003 247.9)` | Alternating section / subtle surface                            | Primary text (`--color-text-primary`)                          |
| `100` | `#e9ecf1` | `oklch(0.942 0.007 260.7)` | Sunken inputs, table header, map well                           | High-contrast secondary text (`more` contrast)                 |
| `200` | `#dadee5` | `oklch(0.900 0.010 261.8)` | Subtle border, card hover                                       | Subtle highlight text                                          |
| `300` | `#cad0d8` | `oklch(0.855 0.013 255.5)` | Table separator, subtle divider, chart grid                     | Secondary body text (`--color-text-secondary`)                 |
| `400` | `#aeb5bf` | `oklch(0.771 0.016 257.2)` | Hovered structural border                                       | Muted caption & timestamp text                                 |
| `500` | `#8c949f` | `oklch(0.664 0.019 256.3)` | Control/input border (`3.06:1`), disabled text                  | Strong control border, disabled text                           |
| `600` | `#6d7580` | `oklch(0.559 0.020 256.3)` | Muted caption text (`4.66:1`)                                   | Control/input border (`3.43:1`), hovered border                |
| `700` | `#515962` | `oklch(0.460 0.018 251.3)` | Secondary body text (`7.11:1`), strong border                   | Subtle card divider, table separator, chart grid               |
| `800` | `#363c45` | `oklch(0.354 0.018 258.4)` | Pressed neutral button / dark-code pill                         | Raised surface (menus, popovers, row hover, sunken well)       |
| `900` | `#1d2229` | `oklch(0.250 0.015 256.8)` | Elevated dark card/CTA banner text                              | Card & panel surface (`--color-bg-surface`)                    |
| `950` | `#0a0e13` | `oklch(0.162 0.012 254.2)` | Primary ink (`--color-text-primary`), `--color-text-on-warning` | Page background (`--color-bg-page`), `--color-text-on-warning` |

### 2.2 Primary / Brand Accent — Civic Cobalt (`H ≈ 255°`)


| Step  | Hex       | OKLCH (`L C H`)            | Light Mode Role                                             | Dark Mode Role                                               |
| ------- | ----------- | ---------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------- |
| `50`  | `#f2f6fb` | `oklch(0.972 0.008 253.9)` | Subtle accent surface (`--color-accent-subtle`)             | —                                                           |
| `100` | `#deeaf8` | `oklch(0.932 0.023 252.2)` | Selected nav pill / icon container                          | High-contrast accent text (`more` contrast)                  |
| `200` | `#c4daf7` | `oklch(0.881 0.047 255.4)` | Subtle accent border, active tag border                     | Strong accent link text                                      |
| `300` | `#a4c8f6` | `oklch(0.823 0.076 254.8)` | —                                                          | Accent links, active tab text, icons (`--color-accent-text`) |
| `400` | `#77aef5` | `oklch(0.741 0.119 255.3)` | Hovered accent border                                       | Focus ring (`6.97:1` on `900`), selected map pin halo        |
| `500` | `#2b8af6` | `oklch(0.636 0.183 254.9)` | Chart accent bar / line *(never white text)*                | Bright graphic accent / active map stroke                    |
| `600` | `#1f6ac1` | `oklch(0.527 0.154 255.3)` | **Primary solid fill** (`--color-accent-solid`), focus ring | **Primary solid fill** (`--color-accent-solid`, `#fff` text) |
| `700` | `#21538f` | `oklch(0.441 0.112 254.9)` | **Solid fill hover**, inline links (`--color-accent-text`)  | **Solid fill hover** (`--color-accent-solid-hover`)          |
| `800` | `#203f67` | `oklch(0.365 0.079 255.6)` | High-contrast text on `cobalt-100`                          | Subtle accent border (`--color-accent-border`)               |
| `900` | `#1a2c44` | `oklch(0.290 0.050 256.0)` | Increased-contrast link ink                                 | Subtle accent badge surface (`--color-accent-subtle`)        |
| `950` | `#101b28` | `oklch(0.219 0.030 253.2)` | —                                                          | Recessed accent callout surface                              |

### 2.3 Success — Civic Emerald (`H ≈ 152°` · Resolved SLAs, Low Severity, PSI `AAA`–`A`)


| Step  | Hex       | OKLCH (`L C H`)            | Light Mode Role                                        | Dark Mode Role                                                  |
| ------- | ----------- | ---------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------- |
| `50`  | `#eafbee` | `oklch(0.972 0.025 152.9)` | Resolved pill bg, PSI `AA` badge, SLA healthy card     | —                                                              |
| `100` | `#c1f9cf` | `oklch(0.933 0.080 152.3)` | Low-severity card bg, PSI `AAA` badge                  | High-contrast success text (`more` contrast)                    |
| `200` | `#72f89e` | `oklch(0.882 0.172 152.0)` | Success subtle border                                  | Dark PSI `AAA` badge text                                       |
| `300` | `#52e588` | `oklch(0.821 0.181 152.1)` | —                                                     | Success KPI numbers, `RESOLVED` text, `L:` readout              |
| `400` | `#3dc973` | `oklch(0.742 0.171 152.1)` | Hovered success border                                 | Resolved Leaflet pin & Chart.js bar (`--color-success-graphic`) |
| `500` | `#26a459` | `oklch(0.635 0.154 151.9)` | KPI left-bar accent *(never white text)*               | Resolved KPI left-bar accent                                    |
| `600` | `#237f46` | `oklch(0.529 0.123 151.9)` | **Solid success fill** (`Mark Fixed`, healthy map pin) | **Solid success fill** (`--color-success-solid`)                |
| `700` | `#246039` | `oklch(0.439 0.089 152.3)` | Solid hover, success text on `50` / `#fff` (`AA`)      | Solid success hover                                             |
| `800` | `#22482e` | `oklch(0.365 0.063 152.4)` | High-contrast text on `emerald-100` (`AAA`, `Low`)     | Dark success badge border                                       |
| `900` | `#1c3121` | `oklch(0.290 0.040 150.8)` | Increased-contrast success text                        | Dark `RESOLVED` badge bg (`--color-success-subtle`)             |
| `950` | `#121d15` | `oklch(0.217 0.022 152.8)` | —                                                     | Recessed dark success surface (`AA` dark badge)                 |

### 2.4 Warning — Signal Amber (`H ≈ 70°` · 5-Day SLA Countdown, Medium Severity, PSI `BBB`–`B`)

> **Polarity Rule:** Amber cannot hold white text cleanly while staying recognizably amber (`#d97706` fails at `3.19:1`, and `L = 0.529` shifts brown). Therefore, solid warning fills use **`amber-300` (`#f6b76a`) paired with dark `slate-950` (`#0a0e13`) ink**, while text on light surfaces uses `amber-700`/`amber-800`.


| Step  | Hex       | OKLCH (`L C H`)           | Light Mode Role                                            | Dark Mode Role                                                       |
| ------- | ----------- | --------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------- |
| `50`  | `#fbf5ee` | `oklch(0.973 0.011 71.9)` | Active SLA pill bg, PSI `BBB` badge, INSPIRE award pill    | —                                                                   |
| `100` | `#f8e5d0` | `oklch(0.932 0.035 70.2)` | Medium-severity card bg, PSI `BB` badge                    | High-contrast warning text (`more` contrast)                         |
| `200` | `#f8d1a5` | `oklch(0.883 0.072 70.1)` | Warning subtle border, `amber-300` hover bg                | Strong warning badge text                                            |
| `300` | `#f6b76a` | `oklch(0.822 0.119 70.4)` | **Solid warning fill** (with `slate-950` text, PSI `B`)    | **Solid warning fill** (`slate-950` text) & dark warning text (`M:`) |
| `400` | `#e49a35` | `oklch(0.743 0.142 70.0)` | Hovered warning border                                     | Dark-mode warning map pin, Chart.js medium bar, award icon           |
| `500` | `#bb7b20` | `oklch(0.635 0.127 69.9)` | Light-mode warning icon / graphic (`3.52:1` UI), Chart bar | KPI left-bar accent                                                  |
| `600` | `#90601e` | `oklch(0.529 0.101 70.3)` | Warning strong border                                      | Muted bronze divider                                                 |
| `700` | `#6d4b20` | `oklch(0.441 0.074 70.0)` | Light warning text on `amber-50` (`BBB`)                   | —                                                                   |
| `800` | `#50391f` | `oklch(0.364 0.051 68.4)` | High-contrast text on `amber-100` (`BB`, `Medium`)         | Dark warning badge border                                            |
| `900` | `#362919` | `oklch(0.291 0.033 71.7)` | Increased-contrast warning text                            | Dark `5D REMAINING` badge bg (`--color-warning-subtle`)              |
| `950` | `#201910` | `oklch(0.219 0.020 73.5)` | —                                                         | Recessed dark warning surface (`BB` dark badge)                      |

### 2.5 Error / Danger — Hazard Crimson (`H ≈ 25°` · High Structural Hazard, Breached SLA, PSI `CCC`–`C`)


| Step  | Hex       | OKLCH (`L C H`)           | Light Mode Role                                         | Dark Mode Role                                                          |
| ------- | ----------- | --------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| `50`  | `#fbf4f3` | `oklch(0.972 0.008 27.2)` | Breached SLA pill bg, PSI `CCC` badge                   | —                                                                      |
| `100` | `#f8e3e0` | `oklch(0.932 0.023 27.3)` | High-severity card bg, PSI `CC` badge                   | High-contrast danger text (`more` contrast)                             |
| `200` | `#f8ccc8` | `oklch(0.882 0.050 24.2)` | Error subtle border                                     | Strong error readout                                                    |
| `300` | `#f7b0aa` | `oklch(0.823 0.084 24.5)` | —                                                      | Dark active-hazard KPI number, `H:` count, breached SLA text            |
| `400` | `#f6867f` | `oklch(0.741 0.138 24.7)` | Hovered danger border                                   | Dark-mode active map pin & Chart.js high bar (`--color-danger-graphic`) |
| `500` | `#f7313a` | `oklch(0.634 0.230 25.0)` | KPI left-bar accent *(never white text)*                | KPI left-bar accent                                                     |
| `600` | `#c0272d` | `oklch(0.527 0.188 24.9)` | **Solid danger fill** (`C Failed` badge, light map pin) | **Solid danger fill** (`--color-danger-solid`, `#fff` text)             |
| `700` | `#902828` | `oklch(0.440 0.140 25.0)` | Solid danger hover, light danger text (`CCC`)           | Solid danger hover                                                      |
| `800` | `#682623` | `oklch(0.366 0.096 25.5)` | High-contrast text on `crimson-100` (`CC`, `High`)      | Dark danger badge border                                                |
| `900` | `#451e1b` | `oklch(0.290 0.061 26.0)` | Increased-contrast danger text                          | Dark critical badge bg (`--color-danger-subtle`)                        |
| `950` | `#291311` | `oklch(0.218 0.037 26.0)` | —                                                      | Recessed dark danger surface (`CC` dark badge)                          |

### 2.6 Channel & Special Constants


| Token                           | Hex       | Contrast Pairing                                  | Rule                                         |
| --------------------------------- | ----------- | --------------------------------------------------- | ---------------------------------------------- |
| `--color-bg-white`              | `#ffffff` | Page base (light) & `#ffffff` text on `600` fills | Never mix into dark-mode card backgrounds    |
| `--color-channel-whatsapp`      | `#25d366` | `#0a0e13` (`slate-950`) ink: **9.76:1 / Lc 65.8** | External WhatsApp CTA in Dark & Nav contexts |
| `--color-channel-whatsapp-deep` | `#15803d` | `#ffffff` ink: **5.02:1 / Lc -79.6**              | External WhatsApp solid CTA in Light Hero    |

---

## 3. Unified Light & Dark Token Architecture

Both `web/` (Tailwind v4 `@theme`) and `src/` (Cloudflare Worker CSS) consume the exact same variable contract. **Use `.dark` on `<html>` as the single switching mechanism**; evaluate `window.matchMedia('(prefers-color-scheme: dark)')` only on initial load when no saved user preference exists in `localStorage`.

```css
:root {
  color-scheme: light dark;
}

@theme {
  /* Tier 1: Primitives (full 50–950 ramps from Section 2) */
  --color-slate-50: #f7f9fb;
  --color-slate-100: #e9ecf1;
  --color-slate-200: #dadee5;
  --color-slate-300: #cad0d8;
  --color-slate-400: #aeb5bf;
  --color-slate-500: #8c949f;
  --color-slate-600: #6d7580;
  --color-slate-700: #515962;
  --color-slate-800: #363c45;
  --color-slate-900: #1d2229;
  --color-slate-950: #0a0e13;

  --color-cobalt-50: #f2f6fb;
  --color-cobalt-100: #deeaf8;
  --color-cobalt-200: #c4daf7;
  --color-cobalt-300: #a4c8f6;
  --color-cobalt-400: #77aef5;
  --color-cobalt-500: #2b8af6;
  --color-cobalt-600: #1f6ac1;
  --color-cobalt-700: #21538f;
  --color-cobalt-800: #203f67;
  --color-cobalt-900: #1a2c44;
  --color-cobalt-950: #101b28;

  --color-emerald-50: #eafbee;
  --color-emerald-100: #c1f9cf;
  --color-emerald-200: #72f89e;
  --color-emerald-300: #52e588;
  --color-emerald-400: #3dc973;
  --color-emerald-500: #26a459;
  --color-emerald-600: #237f46;
  --color-emerald-700: #246039;
  --color-emerald-800: #22482e;
  --color-emerald-900: #1c3121;
  --color-emerald-950: #121d15;

  --color-amber-50: #fbf5ee;
  --color-amber-100: #f8e5d0;
  --color-amber-200: #f8d1a5;
  --color-amber-300: #f6b76a;
  --color-amber-400: #e49a35;
  --color-amber-500: #bb7b20;
  --color-amber-600: #90601e;
  --color-amber-700: #6d4b20;
  --color-amber-800: #50391f;
  --color-amber-900: #362919;
  --color-amber-950: #201910;

  --color-crimson-50: #fbf4f3;
  --color-crimson-100: #f8e3e0;
  --color-crimson-200: #f8ccc8;
  --color-crimson-300: #f7b0aa;
  --color-crimson-400: #f6867f;
  --color-crimson-500: #f7313a;
  --color-crimson-600: #c0272d;
  --color-crimson-700: #902828;
  --color-crimson-800: #682623;
  --color-crimson-900: #451e1b;
  --color-crimson-950: #291311;

  /* Tier 2: Semantic Roles (Light Mode Default) */
  --color-bg-page: #ffffff;
  --color-bg-surface: #ffffff;
  --color-bg-subtle: var(--color-slate-50);
  --color-bg-sunken: var(--color-slate-100);
  --color-bg-raised: #ffffff;
  --color-bg-hover: var(--color-slate-100);
  --color-bg-scrim: oklch(0.162 0.012 254.2 / 0.68);
  --color-bg-nav: oklch(1 0 0 / 0.94);

  --color-text-primary: var(--color-slate-950);
  --color-text-secondary: var(--color-slate-700);
  --color-text-muted: var(--color-slate-600);
  --color-text-disabled: var(--color-slate-500);
  --color-text-inverse: #ffffff;
  --color-text-on-accent: #ffffff;
  --color-text-on-warning: var(--color-slate-950);

  --color-border-subtle: var(--color-slate-200);
  --color-border-separator: var(--color-slate-300);
  --color-border-default: var(--color-slate-500);
  --color-border-strong: var(--color-slate-700);
  --color-border-focus: var(--color-cobalt-600);

  --color-accent-subtle: var(--color-cobalt-50);
  --color-accent-border: var(--color-cobalt-200);
  --color-accent-solid: var(--color-cobalt-600);
  --color-accent-solid-hover: var(--color-cobalt-700);
  --color-accent-text: var(--color-cobalt-700);
  --color-accent-graphic: var(--color-cobalt-500);

  --color-success-subtle: var(--color-emerald-50);
  --color-success-border: var(--color-emerald-200);
  --color-success-solid: var(--color-emerald-600);
  --color-success-solid-hover: var(--color-emerald-700);
  --color-success-text: var(--color-emerald-700);
  --color-success-graphic: var(--color-emerald-600);

  --color-warning-subtle: var(--color-amber-50);
  --color-warning-border: var(--color-amber-200);
  --color-warning-solid: var(--color-amber-300);
  --color-warning-solid-hover: var(--color-amber-200);
  --color-warning-text: var(--color-amber-700);
  --color-warning-graphic: var(--color-amber-500);

  --color-danger-subtle: var(--color-crimson-50);
  --color-danger-border: var(--color-crimson-200);
  --color-danger-solid: var(--color-crimson-600);
  --color-danger-solid-hover: var(--color-crimson-700);
  --color-danger-text: var(--color-crimson-700);
  --color-danger-graphic: var(--color-crimson-600);

  --color-channel-whatsapp-bg: #15803d;
  --color-channel-whatsapp-text: #ffffff;
}

.dark {
  --color-bg-page: var(--color-slate-950);
  --color-bg-surface: var(--color-slate-900);
  --color-bg-subtle: var(--color-slate-900);
  --color-bg-sunken: var(--color-slate-800);
  --color-bg-raised: var(--color-slate-800);
  --color-bg-hover: var(--color-slate-800);
  --color-bg-scrim: oklch(0.08 0.01 255 / 0.78);
  --color-bg-nav: oklch(0.162 0.012 254.2 / 0.92);

  --color-text-primary: var(--color-slate-50);
  --color-text-secondary: var(--color-slate-300);
  --color-text-muted: var(--color-slate-400);
  --color-text-disabled: var(--color-slate-500);
  --color-text-inverse: var(--color-slate-950);

  --color-border-subtle: var(--color-slate-700);
  --color-border-separator: var(--color-slate-700);
  --color-border-default: var(--color-slate-600);
  --color-border-strong: var(--color-slate-500);
  --color-border-focus: var(--color-cobalt-400);

  --color-accent-subtle: var(--color-cobalt-900);
  --color-accent-border: var(--color-cobalt-800);
  --color-accent-text: var(--color-cobalt-300);
  --color-accent-graphic: var(--color-cobalt-400);

  --color-success-subtle: var(--color-emerald-900);
  --color-success-border: var(--color-emerald-800);
  --color-success-text: var(--color-emerald-300);
  --color-success-graphic: var(--color-emerald-400);

  --color-warning-subtle: var(--color-amber-900);
  --color-warning-border: var(--color-amber-800);
  --color-warning-text: var(--color-amber-300);
  --color-warning-graphic: var(--color-amber-400);

  --color-danger-subtle: var(--color-crimson-900);
  --color-danger-border: var(--color-crimson-800);
  --color-danger-text: var(--color-crimson-300);
  --color-danger-graphic: var(--color-crimson-400);

  --color-channel-whatsapp-bg: #25d366;
  --color-channel-whatsapp-text: var(--color-slate-950);
}

/* Increased Contrast: separate blocks per appearance (gap widened >= 0.15 OKLCH L) */
@media (prefers-contrast: more) {
  :root {
    --color-text-secondary: var(--color-slate-900);
    --color-border-subtle: var(--color-slate-400);
    --color-border-default: var(--color-slate-700);
    --color-accent-solid: var(--color-cobalt-800);
    --color-accent-text: var(--color-cobalt-900);
    --color-success-text: var(--color-emerald-900);
    --color-warning-text: var(--color-amber-900);
    --color-danger-text: var(--color-crimson-900);
  }

  .dark {
    --color-bg-page: #000000;
    --color-bg-surface: var(--color-slate-950);
    --color-text-primary: #ffffff;
    --color-text-secondary: var(--color-slate-100);
    --color-border-subtle: var(--color-slate-500);
    --color-border-default: var(--color-slate-400);
    --color-accent-solid: var(--color-cobalt-800);
    --color-accent-text: var(--color-cobalt-100);
    --color-success-text: var(--color-emerald-100);
    --color-warning-text: var(--color-amber-100);
    --color-danger-text: var(--color-crimson-100);
  }
}
```

### Theme-Switch Transition Suppression

When the user clicks the theme toggle, disable transitions for one frame so surfaces and text snap cleanly without smearing:

```js
export function setTheme(nextTheme) {
  const root = document.documentElement;
  const style = document.createElement("style");
  style.textContent = "*, *::before, *::after { transition: none !important; }";
  document.head.appendChild(style);

  root.classList.toggle("dark", nextTheme === "dark");
  localStorage.setItem("theme", nextTheme);

  getComputedStyle(root).backgroundColor; // flush styles
  requestAnimationFrame(() => style.remove());
}
```

---

## 4. How the Product Should Look (Website & Dashboard)

### 4.1 Unified Top Navigation (`/` and `/dashboard`)

- Sticky header with `background-color: var(--color-bg-nav)`, `backdrop-filter: blur(8px)`, and `border-bottom: 1px solid var(--color-border-separator)`.
- **Left**: Civic badge mark (`cobalt-100` / `cobalt-900` dark) + `Pothole Tracker AI`.
- **Center**: Calm neutral links (`--color-text-secondary` → `--color-text-primary` on hover; active route uses `--color-accent-text` + `--color-accent-subtle`).
- **Right**:
  1. **Theme Toggle** (`Sun` / `Moon` icon button, `40×40px` hit target, neutral `border-default` outline).
  2. **Secondary link**: *WhatsApp Bot* (`--color-channel-whatsapp-bg` only when rendered as the external CTA).
  3. **Primary CTA**: *Live Dashboard* (`--color-accent-solid` + `--color-text-on-accent`).

### 4.2 Product Website (`/`) Section Rhythm

Every landing section adapts cleanly to Light & Dark mode by alternating only `--color-bg-page` and `--color-bg-subtle` separated by `1px solid var(--color-border-subtle)`:

1. **Hero (`--color-bg-page` + subtle architectural road-grid)**:
   - Grid overlay uses `oklch(0.162 0.012 254.2 / 0.04)` in light and `oklch(0.981 0.003 247.9 / 0.04)` in dark.
   - Top badge: INSPIRE Awards – MANAK pill using `--color-warning-subtle` / `--color-warning-text` / `--color-warning-border` (warm gold/amber seal).
   - Dual CTAs: Primary *Explore Dashboard* (`--color-accent-solid`) + *Use the Bot* (`--color-channel-whatsapp-bg`).
   - Phone device frame holds real WhatsApp capture with crisp inset outline (`1px solid oklch(0 0 0 / 0.1)` light, `oklch(1 0 0 / 0.1)` dark).
2. **Field Walkthrough (`--color-bg-subtle`)**:
   - Step numbers (`Step 01`, `Step 02`) use `--color-accent-text` in `JetBrains Mono`. Video and WhatsApp captures sit on `--color-bg-surface` cards with concentric border radius.
3. **Objective PSI Engine (`--color-bg-page`)**:
   - Left: Formula block in `--color-bg-sunken` (`slate-100` light / `slate-800` dark) + 3 severity weight cards (`Low` Success, `Medium` Warning, `High` Error).
   - Right: 9-row `AAA`–`C` Grading Scale table using the verified PSI badge tokens in Section 4.4.
4. **Live Operations Showcase (`--color-bg-subtle`)**:
   - Presents the dashboard preview matching the user's active theme (provide light & dark preview crops or unified framed viewport) with real-time SLA metric chips.
5. **Stakeholders & Impact (`--color-bg-page`)**:
   - 4-column metric strip (`0 Apps`, `5 Days SLA`, `3 Tiers`, `< 10s`) with `--color-accent-text` numerals + 2×2 stakeholder cards on `--color-bg-surface` (replacing the old neon-green background wash).
6. **INSPIRE Awards – MANAK (`--color-bg-subtle`)**:
   - Replaces the disconnected `#1E1B4B` indigo block with a `--color-bg-surface` feature panel accented by an `--color-accent-border` + `--color-warning-subtle` gold award crest, keeping the brand continuous.
7. **FAQ & Footer (`--color-bg-page` / `--color-bg-subtle`)**:
   - 2×2 FAQ cards (`--color-bg-surface`), a unified Final CTA card (`--color-bg-raised` with `--color-accent-border`), and a theme-aware footer.

### 4.3 Municipal Operations Dashboard (`/dashboard`)

- **KPI Strip (4 Cards on `--color-bg-surface`)**:
  - *Active Hazards*: `--color-danger-text` numeric readout, `--color-danger-graphic` left accent (`3px`).
  - *Resolved Potholes*: `--color-success-text` numeric readout, `--color-success-graphic` left accent.
  - *SLA At-Risk / Active Window*: `--color-warning-text` readout, `--color-warning-graphic` left accent.
  - *SLA Compliance*: `--color-text-primary` readout, `--color-accent-graphic` left accent.
- **Filter Toolbar**: Sunken inputs (`--color-bg-sunken` + `border: 1px solid var(--color-border-default)` so inputs hit ≥ 3:1 boundary contrast in both modes). Filter tabs (`All`, `Active`, `Resolved`) fill only the active tab with `--color-accent-solid`.
- **Leaflet GIS Map**:
  - Pair Light Mode with CartoDB **Positron** tiles and Dark Mode with CartoDB **Dark Matter** tiles (avoiding CSS `invert()` hacks on maps).
  - Pins use `--color-danger-graphic` (`#c0272d` light / `#f6867f` dark) for active hazards, `--color-warning-graphic` for medium, `--color-success-graphic` (`#237f46` light / `#3dc973` dark) for resolved, with a `#ffffff` (light) or `slate-950` (dark) `2px` pin halo and `--color-border-focus` ring when selected.
- **Chart.js Analytics**:
  - Bar/Doughnut series read `--color-danger-graphic`, `--color-warning-graphic`, `--color-success-graphic`, and `--color-text-muted`.
  - Axis ticks use `--color-text-secondary`; gridlines use `--color-border-separator`.
- **Hazard Log & SLA Table**:
  - `Mark Fixed` is a clean outlined success action (`--color-bg-surface`, `--color-success-text`, `1px solid var(--color-success-graphic)`) that fills `--color-success-solid` on hover—never competing visually with page-level primary CTAs.

### 4.4 Standardized PSI Grade Scale (`AAA` – `C`) in Light & Dark Modes

Every badge below uses solid tokens (no alpha fills behind text) and clears **WCAG 2.1 AA** and **APCA `Lc 60+`**:


| Grade   | Range        | Light Mode (FG on BG)          | Light WCAG / APCA     | Dark Mode (FG on BG)           | Dark WCAG / APCA       |
| --------- | -------------- | -------------------------------- | ----------------------- | -------------------------------- | ------------------------ |
| **AAA** | `< 2`        | `emerald-800` on `emerald-100` | **8.71:1 / Lc 82.4**  | `emerald-200` on `emerald-900` | **10.35:1 / Lc -82.7** |
| **AA**  | `2 – 4.9`   | `emerald-700` on `emerald-50`  | **6.96:1 / Lc 80.7**  | `emerald-300` on `emerald-950` | **10.66:1 / Lc -74.0** |
| **A**   | `5 – 9.9`   | `emerald-700` on `#ffffff`     | **7.48:1 / Lc 85.8**  | `emerald-300` on `slate-900`   | **9.84:1 / Lc -73.1**  |
| **BBB** | `10 – 19.9` | `amber-700` on `amber-50`      | **7.24:1 / Lc 81.6**  | `amber-300` on `slate-900`     | **9.06:1 / Lc -68.1**  |
| **BB**  | `20 – 34.9` | `amber-800` on `amber-100`     | **8.79:1 / Lc 81.2**  | `amber-300` on `amber-950`     | **9.85:1 / Lc -69.1**  |
| **B**   | `35 – 49.9` | `slate-950` on `amber-300`     | **10.97:1 / Lc 71.2** | `slate-950` on `amber-300`     | **10.97:1 / Lc 71.2**  |
| **CCC** | `50 – 74.9` | `crimson-700` on `crimson-50`  | **7.67:1 / Lc 82.0**  | `crimson-300` on `slate-900`   | **8.94:1 / Lc -67.3**  |
| **CC**  | `75 – 99.9` | `crimson-800` on `crimson-100` | **9.02:1 / Lc 81.2**  | `crimson-300` on `crimson-950` | **9.82:1 / Lc -68.4**  |
| **C**   | `≥ 100`     | `#ffffff` on `crimson-600`     | **5.88:1 / Lc -83.1** | `#ffffff` on `crimson-600`     | **5.88:1 / Lc -83.1**  |

---

## 5. Typography, Surfaces & Interaction Polish

- **Type Stack**:
  - Display / KPI Numerals: `Space Grotesk` (`600`, `700`), `letter-spacing: -0.025em`
  - UI / Body: `Plus Jakarta Sans` (`400`, `500`, `600`, `700`)
  - Telemetry (`PSI`, lat/lng, Report IDs, SLA timers): `JetBrains Mono` (`400`, `500`, `600`) with `font-variant-numeric: tabular-nums`
- **Concentric Radii**:
  - Control / badge: `--radius-control: 8px`
  - Card / panel: `--radius-card: 16px` (`12px` for compact dashboard cards; keep nested inner media radius = `outer - padding - border`, e.g., `16px - 8px = 8px` or `24px - 12px = 12px`)
- **Elevation & Forced-Colors Guard**:
  - Light cards rely on `1px solid var(--color-border-subtle)` + subtle ambient shadow (`0 1px 2px oklch(0.162 0.012 254.2 / 0.05), 0 4px 12px oklch(0.162 0.012 254.2 / 0.04)`).
  - Dark cards rely on surface luminance stepping (`slate-950` → `slate-900` → `slate-800`) + `1px solid var(--color-border-subtle)` and `border: 1px solid transparent` under shadow-only rings for forced-colors mode.
- **Image Outlines**: Screenshots and WhatsApp captures use `outline: 1px solid oklch(0 0 0 / 0.1); outline-offset: -1px;` in Light mode and `oklch(1 0 0 / 0.1)` in Dark mode—never tinted slate or cobalt outlines.
- **Icons & Motion**:
  - Single icon library (`lucide-react` on `web/`, inline stroke SVGs on `src/`), `stroke="currentColor"`, stroke weight `1.75px`–`2px`.
  - Wrap hover rules in `@media (hover: hover)` and set `-webkit-tap-highlight-color: transparent` on buttons.
  - Interactive transitions name exact properties (`transition-property: background-color, border-color, color, scale; transition-duration: 150ms; transition-timing-function: ease-out;`), never `transition: all`.
  - Active button press scales to `0.96` (`:not(:disabled):active`) only inside `@media (prefers-reduced-motion: no-preference)`.
  - Modals and drawers set `overscroll-behavior: contain`.

---

## 6. Ideal Contrast Targets & Full Verified Contrast Matrix

### Target Standards for Pothole Tracker AI

- **WCAG 2.1 AA** as the non-negotiable conformance baseline (`≥ 4.5:1` normal text, `≥ 3:1` large text and UI boundaries/graphics).
- **APCA W3 (`Lc`)** to guarantee perceived parity between Light and Dark modes:
  - Body text & SLA table data: **≥ Lc 75** (aim for **Lc 90+** on primary text)
  - Secondary labels, buttons, KPI readouts, badges: **≥ Lc 60**
  - Icons & solid UI graphics: **≥ Lc 45** (fine/outline icons) / **≥ Lc 30** (solid graphics)
  - Subtle structural dividers & chart gridlines: **≥ Lc 15**

### Complete Verified Contrast Measurements


| Role / Pair                        | Light Mode (`#ffffff` / `slate-50`)                   | Dark Mode (`slate-950` / `slate-900`)                                                              | Target           |
| ------------------------------------ | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------ |
| Primary text on Page               | `slate-950` on `#ffffff`: **19.35:1 (`Lc 105.6`)**    | `slate-50` on `slate-950`: **18.34:1 (`Lc -103.4`)**                                               | ≥ 7:1 / Lc 90   |
| Primary text on Surface / Subtle   | `slate-950` on `slate-50`: **18.34:1 (`Lc 101.9`)**   | `slate-50` on `slate-900`: **15.15:1 (`Lc -101.4`)**                                               | ≥ 7:1 / Lc 90   |
| Secondary text on Page             | `slate-700` on `#ffffff`: **7.11:1 (`Lc 84.7`)**      | `slate-300` on `slate-950`: **12.46:1 (`Lc -77.4`)**                                               | ≥ 4.5:1 / Lc 75 |
| Secondary text on Surface / Subtle | `slate-700` on `slate-50`: **6.73:1 (`Lc 80.9`)**     | `slate-300` on `slate-900`: **10.30:1 (`Lc -75.3`)**                                               | ≥ 4.5:1 / Lc 75 |
| Muted caption text on Page         | `slate-600` on `#ffffff`: **4.66:1 (`Lc 72.4`)**      | `slate-400` on `slate-950`: **9.36:1 (`Lc -61.6`)**                                                | ≥ 4.5:1 / Lc 60 |
| Accent solid button                | `#ffffff` on `cobalt-600`: **5.40:1 (`Lc -81.7`)**    | `#ffffff` on `cobalt-600`: **5.40:1 (`Lc -81.7`)**                                                 | ≥ 4.5:1 / Lc 60 |
| Accent solid hover                 | `#ffffff` on `cobalt-700`: **7.78:1 (`Lc -91.4`)**    | `#ffffff` on `cobalt-700`: **7.78:1 (`Lc -91.4`)**                                                 | ≥ 4.5:1 / Lc 60 |
| Accent text on Surface             | `cobalt-700` on `#ffffff`: **7.78:1 (`Lc 86.7`)**     | `cobalt-300` on `slate-900`: **9.27:1 (`Lc -69.2`)**                                               | ≥ 4.5:1 / Lc 60 |
| Accent text on Subtle badge        | `cobalt-700` on `cobalt-50`: **7.17:1 (`Lc 81.0`)**   | `cobalt-300` on `cobalt-900`: **8.18:1 (`Lc -67.4`)**                                              | ≥ 4.5:1 / Lc 60 |
| Success solid button               | `#ffffff` on `emerald-600`: **5.01:1 (`Lc -79.6`)**   | `#ffffff` on `emerald-600`: **5.01:1 (`Lc -79.6`)**                                                | ≥ 4.5:1 / Lc 60 |
| Success text on Subtle badge       | `emerald-700` on `emerald-50`: **6.96:1 (`Lc 80.7`)** | `emerald-300` on `emerald-900`: **8.55:1 (`Lc -71.0`)**                                            | ≥ 4.5:1 / Lc 60 |
| Warning solid fill                 | `slate-950` on `amber-300`: **10.97:1 (`Lc 71.2`)**   | `slate-950` on `amber-300`: **10.97:1 (`Lc 71.2`)**                                                | ≥ 4.5:1 / Lc 60 |
| Warning text on Subtle badge       | `amber-700` on `amber-50`: **7.24:1 (`Lc 81.6`)**     | `amber-300` on `amber-900`: **8.00:1 (`Lc -66.3`)**                                                | ≥ 4.5:1 / Lc 60 |
| Error solid fill                   | `#ffffff` on `crimson-600`: **5.88:1 (`Lc -83.1`)**   | `#ffffff` on `crimson-600`: **5.88:1 (`Lc -83.1`)**                                                | ≥ 4.5:1 / Lc 60 |
| Error text on Subtle badge         | `crimson-700` on `crimson-50`: **7.67:1 (`Lc 82.0`)** | `crimson-300` on `crimson-900`: **8.07:1 (`Lc -65.7`)**                                            | ≥ 4.5:1 / Lc 60 |
| Input / Control border             | `slate-500` on `#ffffff`: **3.06:1 (`Lc 57.5`)**      | `slate-600` on `slate-900`: **3.43:1 (`Lc -26.9`)**                                                | ≥ 3.0:1         |
| Focus ring on Surface              | `cobalt-600` on `#ffffff`: **5.40:1 (`Lc 76.4`)**     | `cobalt-400` on `slate-900`: **6.97:1 (`Lc -54.6`)**                                               | ≥ 3.0:1 / Lc 30 |
| Subtle divider / chart grid        | `slate-300` on `slate-50`: **1.47:1 (`Lc 21.6`)**     | `slate-700` on `slate-900`: **2.25:1 (`Lc -15.0`)**                                                | ≥ Lc 15         |
| `prefers-contrast: more` body      | `slate-900` on `#ffffff`: **15.99:1 (`Lc 103.0`)**    | `slate-100` on `slate-950`: **16.34:1 (`Lc -95.0`)** (`#fff` on `#000`: **21.00:1 / `Lc -107.9`**) | ≥ Lc 90         |
| `prefers-contrast: more` accent    | `cobalt-900` on `#ffffff`: **14.12:1 (`Lc 100.7`)**   | `cobalt-100` on `slate-950`: **15.88:1 (`Lc -93.0`)**                                              | +≥ 0.15 `ΔL`   |

---

## 7. Verification Scope

- **Verified programmatically**: All 55 primitive color values (hex + `oklch()`), step `ΔL` monotonicity, sRGB in-gamut compliance (`clipped=false` across every step), increased-contrast `ΔL` deltas, WCAG 2.1 contrast ratios, and APCA W3 `Lc` scores across Light, Dark, Increased Contrast, and PSI `AAA`–`C` pairings.
- **Not verified**: Live browser rendering over translucent sticky navigation (`backdrop-blur`), real CartoDB Positron / Dark Matter Leaflet map tiles, and video/photo assets.
