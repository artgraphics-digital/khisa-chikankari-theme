# Khisa Chikankari — Theme Architecture & Code Flow

This is a **Shopify Online Store 2.0** theme. Every page is assembled dynamically by Shopify from a shared layout shell, a JSON page template, modular sections, reusable snippets, and global assets.

---

## 1. The Big Picture: How a Page Renders

When a visitor opens any URL on the store, Shopify builds the HTML in this order:

1. **Global Shell (`layout/theme.liquid`)**
   - Wraps every page with `<head>` (fonts, `tokens.css`, `theme.css`, CSS variable overrides from Theme Settings, and `window.KhisaConfig`).
   - Always renders the global chrome: `sections/announcement-bar.liquid`, `sections/header.liquid`, `sections/footer.liquid`, and `sections/cart-drawer.liquid`.
   - Injects the current page's content into `{{ content_for_layout }}`.
   - Loads `assets/theme.js` at the end of `<body>`.

2. **Page Template (`templates/*.json`)**
   - Determines **which sections** appear inside `{{ content_for_layout }}` and in **what order** (e.g., `templates/index.json` for the homepage, `templates/product.json` for product pages, `templates/collection.json` for collections).
   - Stores the merchant-configured settings for those sections.

3. **Sections (`sections/*.liquid`)**
   - Self-contained page blocks (e.g., `hero-banner.liquid`, `featured-collection.liquid`, `main-product.liquid`).
   - Each section has Liquid/HTML markup at the top and a `{% schema %}` JSON block at the bottom defining what can be customized in the Shopify Theme Editor.

4. **Snippets (`snippets/*.liquid`)**
   - Small, reusable UI partials included inside sections via `{% render 'snippet-name' %}` (e.g., `product-card.liquid`, `price.liquid`, `icon-cart.liquid`, `khisa-logo-full.liquid`).

---

## 2. What Comes From Where

| What | Source | How it flows |
| :--- | :--- | :--- |
| **Colors, fonts, spacing, radii** | `assets/tokens.css` + `config/settings_data.json` | `tokens.css` defines the default CSS custom properties (`--khisa-ivory`, `--khisa-terracotta`, etc.). `layout/theme.liquid` then overrides `:root` variables using values from Theme Settings (`settings_schema.json` / `settings_data.json`). |
| **Component & layout styles** | `assets/theme.css` | Consumes the CSS variables from `tokens.css` and `theme.liquid` to style sections, cards, drawers, and modals. |
| **Store data (products, cart, collections)** | Shopify backend (Liquid objects) | Sections and snippets read Shopify's built-in objects (`product`, `collection`, `cart`, `shop`, `routes`). |
| **Text / copy** | `locales/en.default.json` & Section schemas | UI labels come from `locales/en.default.json` via `{{ 'key' | t }}`. Section-specific headings/subtitles come from the section's `{% schema %}` settings. |
| **Client-side interactivity** | `assets/theme.js` | Reads `window.KhisaConfig` (injected in `layout/theme.liquid`) for Shopify API routes, money format, and free-shipping threshold. |
| **Design rules** | `.agents/rules/design-system.md` | Documentation/reference for AI/developers on brand design tokens and conventions (not loaded by Shopify). |

---

## 3. What Happens When You Change Things Where

### Changing Colors, Typography Scale, or Spacing
- **In Shopify Theme Editor (or `config/settings_data.json`):** Updates the `:root` CSS variables injected by `layout/theme.liquid`, which immediately overrides `assets/tokens.css` across the entire site.
- **In `assets/tokens.css`:** Changes the fallback/base design tokens. Note that if a setting is already set in `config/settings_data.json`, the inline `<style>` in `layout/theme.liquid` takes precedence.
- **In `assets/theme.css`:** Changes how components look structurally (layout, hover states, responsive breakpoints).

### Adding, Reordering, or Removing Page Sections
- **In `templates/*.json` (or Shopify Theme Editor):** Changes which sections render on that page type and their order.
- **In `layout/theme.liquid`:** Changes elements that appear on *every* page (announcement bar, header, footer, cart drawer).

### Changing a Section's Markup or Editor Options
- **In `sections/<name>.liquid`:**
  - Editing the HTML/Liquid changes how that section renders wherever it is used.
  - Editing `{% schema %}` changes what controls appear in the Shopify Theme Editor for that section.

### Changing a Reusable Element (Product Card, Price, Icons)
- **In `snippets/<name>.liquid`:** Updates every section that calls `{% render '<name>' %}`.

### Changing Interactive Behavior (Cart Drawer, Modals, Navigation)
- **In `assets/theme.js`:**
  - **Mobile Nav & Search Modal:** Controlled by `khisaTheme` (`toggleMobileNav`, `toggleSearchModal`).
  - **Cart Drawer:** Controlled by `window.khisaDrawer` using Shopify's AJAX Cart API routes from `window.KhisaConfig.routes`.
  - **Product Page / Size Modal:** Controlled by `window.khisaProduct`.
- **In `layout/theme.liquid`:** Changing `window.KhisaConfig` changes the routes, money formatting, or free-shipping logic passed into `theme.js`.
