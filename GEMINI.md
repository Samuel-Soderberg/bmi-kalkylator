# GEMINI.md

## Project Overview
A bare-bones, fast, single-page **BMI calculator** entirely in **Swedish** (`lang="sv"`) styled with **Google Material Design 3 (Material 3)** aesthetics.

- **Stack**: Pure static HTML (`index.html`), CSS (`styles.css`), and vanilla JavaScript (`app.js`) with zero external dependencies, frameworks, or font requests.
- **UI & Theme**: Minimalist Material 3 card layout with pure CSS design tokens, light mode by default, automatic system dark mode via `@media (prefers-color-scheme: dark)`, and full PC + mobile responsiveness (`inputmode="decimal"`).
- **Functionality**: Live BMI calculation (`BMI = weight_kg / ((height_cm / 100) ** 2)`) supporting both `.` and `,` decimal separators, a 180° SVG half-moon gauge with 6 Swedish/WHO (Socialstyrelsen / 1177) color-coded segments, an animated needle clamped to BMI `12–45`, Swedish decimal comma formatting (`22,4`), and a tonal M3 category chip.

## Local Build & Verification Rule
There is **no build step** (zero bundler or transpiler). However, **after every change**, always verify locally before finishing:

1. **Syntax & Logic Check**:
   - Run `node --check app.js` to confirm there are no JavaScript syntax errors.
   - Verify BMI calculations, decimal parsing (`.` and `,`), category boundaries, and edge cases (empty, zero, negative, extreme values).
2. **Local Preview & Visual Verification**:
   - Serve the project root locally (e.g., `python -m http.server 8080` or `npx serve .`) and open it in a browser.
   - Confirm there are no console or runtime errors, the gauge and needle update accurately on input, both desktop and mobile viewports render cleanly, and both Light Mode and Dark Mode have proper contrast.

## Deployment Target
- **Platform**: **Cloudflare Pages** (static site, no server-side runtime or Functions required).
- **Build command**: *(none — leave empty)*
- **Build output directory**: `.` (serves `index.html`, `styles.css`, and `app.js` directly from the repository root).
