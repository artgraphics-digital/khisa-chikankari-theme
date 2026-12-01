# Khisa Chikankari — Design System & Liquid Implementation Rules

**Always-on Workspace Rule for Shopify Liquid Development**  
This document governs every Shopify Liquid section, snippet, template, and asset built for **Khisa Chikankari**. Every component must strictly adhere to the brand guidelines, design tokens, logo rules, typography, and architectural constraints documented here.

---

## 1. Brand Essence & Architectural Identity

Khisa bridges heirloom Lucknowi needlework (*bakhiya*, *phanda*, *murri*) with contemporary Western tailoring.
- **Visual Mood**: Quiet luxury, generous editorial whitespace, unhurried pacing, clear hierarchy.
- **Tailoring Details**: Architectural `1px` hairline borders (`--khisa-border` / `--khisa-border-strong`), subtle `2px–4px` corner radii (`--radius-xs` to `--radius-md`).
- **Never Allowed**: Loud discount badges, heavy drop shadows, high-saturation gradients, aggressive animation, or urgency banners.

---

## 2. Core Tokens & CSS Variables Reference (`assets/tokens.css`)

All section styles must link to or reference `{{ 'tokens.css' | asset_url | stylesheet_tag }}` or inherit the `:root` variables:

### Color Palette
- `--khisa-ivory: #F1EEE6` — Primary canvas ground (Warm Ivory / Mulmul).
- `--khisa-ink: #211D19` — Deep Charcoal Ink (primary text, borders, dark contrast bands, primary CTAs).
- `--khisa-terracotta: #DC5F2D` — Terracotta Rust (primary accent, flame-stitch dot over `"i"`).
- `--khisa-terracotta-ink: #A8431B` — Accessible dark rust for text requiring ≥ 4.5:1 contrast on ivory/white.
- `--khisa-lavender: #ADA6BC` — Dusty Lavender (secondary accent, muted divider, craft tags).
- `--khisa-white: #FFFFFF` — Pure White for elevated cards, dialogs, and modals.
- `--khisa-soft-tint: #F8F6F1` — Soft tinted surface for product card media ground and input insets.

### Typography Scale & Fonts
- Display Headings: `'Frank Ruhl Libre', Georgia, 'Times New Roman', serif` (Weights: `400`, `500`, `600`, `700`).
- Body & UI: `'Mulish', system-ui, -apple-system, 'Segoe UI', sans-serif` (Weights: `400`, `500`, `600`, `700`).
- **Scale**:
  - H1: `clamp(2.25rem, 4vw, 3.5rem)` / line-height `1.12` / tracking `-0.015em` / weight `500`.
  - H2: `clamp(1.75rem, 3vw, 2.5rem)` / line-height `1.24` / tracking `-0.01em` / weight `500`.
  - H3: `clamp(1.25rem, 1.8vw, 1.625rem)` / line-height `1.28` / weight `500`.
  - Body: `1rem` (`16px`) / line-height `1.65` / weight `400`.
  - UI & Pricing: `0.875rem` (`14px`) / line-height `1.4` / weight `500–600`.
  - Micro-labels: `0.75rem` (`12px`) / uppercase / tracking `0.08em` / weight `600`.

### Layout Rhythm & Architectural Radii
- Max Container: `1320px` (`--container-max`).
- Horizontal Gutters: Desktop `32px` (`--gutter-desktop`) / Mobile `20px` (`--gutter-mobile`).
- Vertical Section Rhythm: Desktop `80px` (`--section-py-desktop`) / Mobile `48px` (`--section-py-mobile`).
- Corner Radii: Strict `2px–4px` (`--radius-xs: 2px`, `--radius-sm: 3px`, `--radius-md: 4px`). `9999px` is strictly reserved for small circular color swatches and status dots.

---

## 3. Brand Identity & Logo Usage

The official mark is located at `assets/khisa-logo.svg`:
1. **Full Embroidery-Hoop Crest (`viewBox="0 0 92.46 97.42"`)**:
   - Used for editorial hero lockups, footer provenance blocks, hangtags, and packaging/authenticity seals.
   - Minimum digital width: `48px`.
2. **Compact Horizontal Wordmark (`viewBox="12 34 68.5 34"`)**:
   - Wordmark `"khisa"` + Terracotta flame-stitch dot over `"i"` without the outer hoop.
   - Used for sticky header navigation (`height: 36px–44px`), mobile drawers, and compact UI toolbars.
   - Minimum digital width: `64px`.
3. **Inverse Variant**:
   - Hoop and lettering rendered in Warm Ivory (`#F1EEE6`); flame-stitch dot stays Terracotta Rust (`#DC5F2D`).
   - Mandatory on dark charcoal `#211D19` footer and dark bands.
4. **Integrity Rules**:
   - Minimum clear space on all sides equal to the height of the flame-stitch dot.
   - Never recolor the terracotta dot `#DC5F2D`.
   - Never add drop shadows, outer glow, or distortion.

---

## 4. Brand Voice & Copywriting in Sections

- **Tone**: Heirloom craftsmanship articulated with modern poise. Whisper luxury—do NOT shout.
- **Punctuation**: **Zero exclamation points (`!`)** in editorial and product descriptions.
- **Terminology**:
  - Refer to needlework by authentic Awadhi stitch names: *Bakhiya* (shadow work), *Phanda* (millet knots), *Murri* (rice-grain stitch), *Keel Kangan*, *Tepchi*.
  - Reference natural textiles: pure cotton, breathable linen, heirloom *mulmul*, fluid viscose.
  - Avoid clichés like *"ethnic fusion"*, *"best of both worlds"*, or *"trendy ethnic wear"*. Never call chikankari a "print".

---

## 5. Shopify Liquid Section Implementation Guidelines

Whenever creating or modifying a Shopify Liquid section:

### 1. Asset Inclusion & Isolation
- Ensure `tokens.css` is referenced in the theme layout or section.
- Scope section CSS using standard BEM classes or section ID selectors (e.g., `#shopify-section-{{ section.id }} .khisa-...`).
- Do not introduce inline color hexes that conflict with tokens. Always use CSS custom properties or mapped brand classes.

### 2. Header & Navigation Specs
- Announcement bar: `#211D19` fill, `#F1EEE6` text, `34px` height, `12px` tracked uppercase copy.
- Navigation bar: `#F1EEE6` or `#FFFFFF` ground, `68px` height, using the compact horizontal wordmark (`36px–44px` height).

### 3. Product Cards & Visual Ratios
- Product image container: strictly `4:5` portrait aspect ratio with `--khisa-soft-tint` (`#F8F6F1`) backdrop and `1px solid var(--khisa-border)`.
- Include tracked `12px` stitch & fabric tag (e.g. `"HAND-TACKED BAKHIYA • PURE MULMUL"`).
- Product title in `Frank Ruhl Libre`.
- Price formatted in Indian Rupees without awkward line wrapping (e.g., `{{ product.price | money }}` or `₹6,800`).
- Tailored architectural size selector pills with `2px–4px` radii.

### 4. Interactive Components & Buttons
- **Primary Action**: Solid `#211D19` fill, `#F1EEE6` label, `2px` radius, `12px 24px` padding, hover transition to `#36302A` or subtle `#DC5F2D` underline accent.
- **Secondary Action**: Transparent ground, `1px solid #211D19`, `#211D19` label, shifting on hover to `#211D19` fill with `#F1EEE6` label.
- **Forms**: Persistent uppercase `12px` labels above inputs, `1px solid` border, `2px` radius, `#211D19` focus ring.

### 5. Provenance Footer Section
- Background: solid `#211D19`.
- Uses Inverse Logo mark (`#F1EEE6` + `#DC5F2D`).
- Typography in `#F1EEE6` with muted links in `#D8D2C5`.
