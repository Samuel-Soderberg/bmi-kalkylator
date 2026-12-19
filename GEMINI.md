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
   - **Always start the local website server** after making a change (e.g., on `http://127.0.0.1:8765/`) and share the URL so the user can preview immediately.
   - Confirm there are no console or runtime errors, the gauge and needle update accurately on input, both desktop and mobile viewports render cleanly, and both Light Mode and Dark Mode have proper contrast.

## Deployment & Publishing Rule
- **Do NOT `git push` or deploy/publish to Cloudflare** (`wrangler deploy`) unless the user explicitly asks you to.
- Always keep changes verified locally only until told to push or publish.
- **Keep `GEMINI.md` tracked in Git** (never add it to `.gitignore`) so it is available when pulling the project on another PC.

## Deployment Target
- **Platform**: **Cloudflare Workers** (static assets via `wrangler.jsonc`, live URL: `https://bmi.berakna.workers.dev`).
- **Build command**: *(none — leave empty)*
- **Assets directory**: `.` (serves `index.html`, `styles.css`, and `app.js` directly from the repository root).
