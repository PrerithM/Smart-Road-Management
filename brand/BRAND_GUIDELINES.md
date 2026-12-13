# Smart Road Management (Pothole Tracker) — Brand & Logo Guidelines

**Selected Direction:** **Location Pin + Winding Road** — A dual-tone location pin framing a winding three-lane road, accented with a high-visibility amber beacon dot.

---

## 1. Master Files

| Asset | File | Use Case |
| --- | --- | --- |
| **Symbol (Light / Primary)** | [`pothole-tracker-symbol.svg`](pothole-tracker-symbol.svg) | Light mode nav badge, cards, hero, documents |
| **Symbol (Dark / Night Command)** | [`pothole-tracker-symbol-dark.svg`](pothole-tracker-symbol-dark.svg) | Dark mode (`#0a0e13` / `#1d2229`) nav & dashboard |
| **Symbol (Small-Size Cut ≤ 24 px)** | [`pothole-tracker-symbol-small.svg`](pothole-tracker-symbol-small.svg) | Favicons (`16×16`, `32×32`) and compact UI chips |
| **Horizontal Lockup (Light)** | [`pothole-tracker-horizontal.svg`](pothole-tracker-horizontal.svg) | Top navigation bar, headers, light-surface banners |
| **Horizontal Lockup (Dark)** | [`pothole-tracker-horizontal-dark.svg`](pothole-tracker-horizontal-dark.svg) | Dark-mode headers, Night Command surfaces |
| **Stacked Lockup** | [`pothole-tracker-stacked.svg`](pothole-tracker-stacked.svg) | Award crests, square social cards, splash screens |

- **Variants & Web Icons:** [`exports/symbol/`](exports/symbol/) contains black, white, monochrome (`#0B1F3A`), square, app-icon, `favicon.ico`, PNG icons (`16`–`512 px`), `site.webmanifest`, and `head-snippet.html`. [`exports/horizontal/`](exports/horizontal/) contains black, white, and monochrome horizontal SVGs + `1200 px` PNGs.

---

## 2. Colour System

| Mode | Primary Navy (Pin Left & Road) | Secondary Teal (Pin Right & Subtitle) | Accent Beacon |
| --- | --- | --- | --- |
| **Light (*Daylight Field*)** | Deep Navy `#0B1F3A` | Civic Teal `#2D6E6B` | Signal Amber `#F4A925` |
| **Dark (*Night Command*)** | Cloud White `#F7F9FB` | Bright Teal `#4FD1C5` | Signal Amber `#F4A925` |
| **One-Colour / Mono** | `#0B1F3A` (Brand), `#111111` (Black), `#FFFFFF` (Reversed) | Same as primary | Same as primary |

---

## 3. Clear Space, Minimum Size & Typography

- **Clear Space:** Maintain at least `0.25×` the symbol width (`64` units on the `256` canvas) of unobstructed breathing room on all sides.
- **Minimum Size:**
  - Full symbol: `24 × 24 px` minimum.
  - Small-size cut (`pothole-tracker-symbol-small.svg`): `16 × 16 px` minimum (heavier strokes, omits the inner pin loop and center road line so channels never plug up).
  - Horizontal lockup: `140 px` wide minimum.
- **Typography:** Wordmark is set in **`Plus Jakarta Sans`** (fallback: `Inter`, `Segoe UI`, `system-ui`), **ExtraBold (800)** for `Smart Road` and **Bold (700)** for `Management`. *Note: Lockup SVGs use live `<text>`; convert text to outlines in a vector editor before sending to print or physical signage.*

---

## 4. Misuse Rules

- Do **not** stretch, skew, or rotate the pin-and-road symbol.
- Do **not** place the Light Mode symbol (`#0B1F3A` / `#2D6E6B`) on dark backgrounds — switch to `pothole-tracker-symbol-dark.svg` or the reversed white variant.
- Do **not** add drop shadows, gradients, or extra strokes to the mark.
- Do **not** use the full-detail symbol at `16 px` — always use `pothole-tracker-symbol-small.svg` / `favicon.ico`.
