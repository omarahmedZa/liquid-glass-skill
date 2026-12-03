# Liquid Glass Skill Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and publish a portable agent skill that applies Apple's Liquid Glass as a material system, with deep references, a research analysis, and a working browser demo.

**Architecture:** A judgment-first `SKILL.md` with progressive disclosure into `references/`. The demo is a static, dependency-free HTML/CSS/JS page: a CSS glass fallback for every browser, plus an SVG displacement lens for Chromium. Node built-ins validate structure, content, and the lens math; the in-app browser verifies rendering, interaction, responsive layout, and accessibility.

**Tech Stack:** Markdown, HTML, CSS, JavaScript ES modules, Node 22 built-in test runner (`node --test`), no external dependencies, no build step.

**Spec:** `docs/superpowers/specs/2026-12-03-liquid-glass-skill-design.md`

## Global Constraints

- Repo: `omarahmedZa/liquid-glass-skill`, public, MIT license.
- Skill id in frontmatter: `liquid-glass`.
- Current as of December 2026; WWDC25 is the foundation, 2027-release refinements are included.
- Every doctrine claim is labelled **Apple-documented** or **working heuristic (synthesis)**.
- No Apple assets, SF Symbols, wallpapers, or copied proprietary code.
- No external dependencies and no build step. Demo runs from a static server because it uses ES modules.
- Web demo and audit checklist target **WCAG 2.2 AA**: 4.5:1 body text, 3:1 large text and UI boundaries, visible focus, 24×24 CSS px minimum targets.
- Glass is a functional layer: never glass on glass, never glass on content cards/tables, regular is the default, clear only over media with dimming.
- The demo must degrade to blur + rim when SVG backdrop filters are unavailable.
- Install a copy at `~/.config/opencode/skills/liquid-glass` after publishing.

## Review Focus

1. **Busy or light backdrop under glass.** Text must stay legible when the aurora is at its brightest or most detailed; tone flipping and tint opacity must not leave low-contrast labels. Tested in Task 10.
2. **Nested glass or glass in the content layer.** The demo must not stack glass on glass, and must keep glass off content cards. Tested structurally in Tasks 8–9.
3. **Reduced transparency and reduced motion.** The interface must become frostier/opaque and stop elastic motion when the OS or demo toggle asks for it, without breaking layout. Tested in Task 10.
4. **Resize and mobile viewport.** The lens map must rebuild after resize; the control panel must become a drawer; no clipped controls or stale refraction. Tested in Tasks 7–9.
5. **Browsers without SVG backdrop filters.** Safari/Firefox must keep the blur + rim fallback, readable text, and no console errors. Tested in Tasks 9–10.

---

### Task 1: Repository scaffold and validation harness

**Files:**
- Create: `package.json`
- Create: `LICENSE`
- Create: `.gitignore`
- Create: `README.md`
- Create: `scripts/validate.mjs`
- Create stubs: `SKILL.md`, `references/*.md`, `demo/index.html`, `demo/styles.css`, `demo/app.js`, `demo/lens.js`, `docs/research/liquid-glass-analysis.md`

**Interfaces:**
- Consumes: nothing.
- Produces: repo root, `npm test`, and `node scripts/validate.mjs`; required-file manifest used by every later task.

- [ ] **Step 1: Initialize the repo and write the validation harness first**

```bash
cd "$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
git init -b main
```

Write `scripts/validate.mjs` to check, at minimum:
- Required files exist: `README.md`, `LICENSE`, `SKILL.md`, the seven reference files, `demo/index.html`, `demo/styles.css`, `demo/app.js`, `demo/lens.js`, `docs/research/liquid-glass-analysis.md`.
- `SKILL.md` starts with `---`, has `name: liquid-glass`, and a non-empty `description:`.
- `SKILL.md` contains headings `## When to use`, `## The three lenses`, `## Workflow`, `## Glass budget`, `## Verification`.
- Every relative Markdown link in the checked files points to an existing file (strip `#anchors`; ignore `http`, `mailto`, and pure anchors).
- No `TODO` or `TBD` remains in `SKILL.md` or `references/`.
- The research doc contains `December 2026`, `Apple-documented`, `working heuristic`, and at least 10 `https://` URLs.
- `demo/index.html` contains no external `src="http` or `href="http` asset references.
- `demo/lens.js` exports `computeDisplacementField` and `buildFilterMarkup`.
- `package.json` has `"name": "liquid-glass-skill"` and `"license": "MIT"`.

`package.json`:

```json
{
  "name": "liquid-glass-skill",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "license": "MIT",
  "scripts": {
    "test": "node --test scripts/content.test.mjs demo/lens.test.mjs && node scripts/validate.mjs",
    "validate": "node scripts/validate.mjs"
  }
}
```

- [ ] **Step 2: Run the harness to verify it fails**

Run: `node scripts/validate.mjs`
Expected: FAIL, listing missing `SKILL.md`, references, demo, and research files.

- [ ] **Step 3: Add the scaffold stubs**

Create the required files with only their headings and frontmatter, so structure checks pass. Stubs must not contain `TODO` or `TBD`; use neutral placeholder prose such as "This section is filled in a later task." Keep the stub prose out of the final deliverable.

`LICENSE`: standard MIT text, copyright `2026 Omar Ahmed`.

`.gitignore`: `node_modules/`, `.DS_Store`, `*.log`.

`README.md`: title and one-line description.

- [ ] **Step 4: Run the harness to verify it passes**

Run: `node scripts/validate.mjs`
Expected: PASS, no missing files.

- [ ] **Step 5: Commit**

```bash
git add package.json LICENSE .gitignore README.md scripts/validate.mjs SKILL.md references demo docs
git commit -m "chore: scaffold liquid glass skill repo"
```

---

### Task 2: `SKILL.md` — the operating system of the skill

**Files:**
- Create: `scripts/content.test.mjs`
- Modify: `SKILL.md`

**Interfaces:**
- Consumes: `scripts/validate.mjs` from Task 1.
- Produces: the canonical skill instructions and the section names later references must match.

- [ ] **Step 1: Write the failing content tests**

In `scripts/content.test.mjs`, use `node:test` and `node:assert/strict` to read `SKILL.md` and assert:
- Frontmatter contains `name: liquid-glass`.
- Headings exist: `## When to use`, `## When not to use`, `## The three lenses`, `### Light`, `### Layer`, `### Liquid`, `## Workflow`, `## Glass budget`, `## Web quick rules`, `## Apple quick rules`, `## Verification`, `## References`.
- The body contains, case-insensitive: `lensing`, `specular`, `regular`, `clear`, `never glass on glass`, `concentric`, `morph`, `materialize`, `reduced motion`, `WCAG 2.2 AA`, `dashboard`, `marketing`, `critique`.
- The body contains the labels `Apple-documented` and `working heuristic`.
- Every reference link in `## References` resolves to a file under `references/`.

Run: `node --test scripts/content.test.mjs`
Expected: FAIL because the stub is missing sections and content.

- [ ] **Step 2: Write `SKILL.md`**

Structure and content requirements:
- Frontmatter description: design and implement Apple-inspired Liquid Glass interfaces; decide where glass belongs, specify optics/geometry/motion, and ship accessible web or SwiftUI implementations. Include trigger phrases: Liquid Glass, Apple glass, iOS 26/27 look, frosted/translucent interface, depth/hierarchy refresh, review this glass UI.
- **When to use:** floating navigation/controls, transient overlays, media-rich surfaces, one primary action that needs emphasis, a hierarchy refresh where content should dominate.
- **When not to use:** content cards/tables/lists, nested glass, flat single-color backgrounds, dense text, no clear functional layer, performance-constrained surfaces, or when the user only wants "a glass theme."
- **The three lenses:** Light (lensing, specular rim, adaptive shadow, stained-glass tint, thickness), Layer (functional layer, regular/clear, no glass-on-glass, grouping, concentricity, tint discipline), Liquid (flex, merge, morph, materialize, pop-from-source, recede, scroll behavior).
- **Workflow:** Step 0 read the room; Step 1 map layers; Step 2 choose material; Step 3 specify optics; Step 4 specify motion; Step 5 implement; Step 6 verify; Step 7 document. State that code is not written before Steps 0–4 are answered.
- **Glass budget:** the eight guardrails from the spec, each marked `working heuristic`, plus the "if removing the glass does not hurt hierarchy, remove it" rule.
- **Web quick rules:** CSS fallback first; SVG lens as progressive enhancement; never animate `backdrop-filter`; respect `prefers-reduced-transparency`, `prefers-contrast`, `prefers-reduced-motion`; cap simultaneous lenses.
- **Apple quick rules:** standard components first; `glassEffect` only for custom elements; `GlassEffectContainer`; `glassEffectID`/transitions; `ConcentricRectangle`; scroll edge and background extension; current as of Dec 2026.
- **Portable application:** how to apply the three lenses to a dashboard (global nav/filters only, never data cards), a marketing page (floating nav/CTA over media, never content sections), a static design (Light/Layer/Liquid as composition rules, never fake refraction without a backdrop), and a design critique (use the seven-criteria audit).
- **Verification:** WCAG 2.2 AA numbers; reduced settings; fallback; performance; glass budget; a "remove the glass" test.
- **References:** link to all seven reference files with one-line purposes.
- Use direct, imperative prose. No preamble. Do not claim Apple endorsement.

Run: `node --test scripts/content.test.mjs` and `node scripts/validate.mjs`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add SKILL.md scripts/content.test.mjs
git commit -m "feat: add liquid glass skill doctrine and workflow"
```

---

### Task 3: Philosophy and design-language references

**Files:**
- Create: `references/philosophy.md`
- Create: `references/design-language.md`
- Modify: `scripts/content.test.mjs`

**Interfaces:**
- Consumes: section vocabulary from `SKILL.md`.
- Produces: the "why" and "where" references linked from `SKILL.md`.

- [ ] **Step 1: Add failing tests**

Assert `references/philosophy.md` contains:
- `Aqua`, `iOS 7`, `iPhone X`, `Dynamic Island`, `visionOS`
- `meta-material`, `lensing`, `optical integrity`, `content-first`
- `Apple-documented`, `working heuristic`
- at least 3 `https://` URLs

Assert `references/design-language.md` contains:
- `functional layer`, `regular`, `clear`, `dimming layer`
- `never glass on glass`, `concentric`, `fixed`, `capsule`
- `scroll edge`, `soft`, `hard`
- `tint`, `primary action`
- `dashboard`, `marketing`, `static`, `critique`
- a table mapping principle → web → SwiftUI → design tool

Run: `node --test scripts/content.test.mjs`
Expected: FAIL for missing content.

- [ ] **Step 2: Write `references/philosophy.md`**

Cover:
- Lineage: Aqua → iOS 7 realtime blur → iPhone X fluidity → Dynamic Island → visionOS → Liquid Glass.
- Liquid Glass as a digital meta-material: bends light instead of scattering it; behaves like a lightweight liquid; visuals and motion designed together.
- Optical integrity: materialize by modulating lensing, not by fading a flat rectangle.
- Content-first hierarchy: glass is a functional layer; it defers to content.
- Honesty: don't imitate glass with a flat translucent fill; if the platform cannot render the optics, degrade clearly.
- Apple's broader principles (purpose, agency, responsibility, familiarity, flexibility, simplicity, craft, delight) and how Liquid Glass serves them.
- A short "what is documented vs. what we infer" note. Mark inferences `working heuristic`.
- Sources with links.

- [ ] **Step 3: Write `references/design-language.md`**

Cover:
- The layer map: content, navigation, transient controls, decoration.
- Regular vs. clear: clear only over media-rich content, with dimming, and bold/bright content above.
- No glass on glass; use fills, transparency, vibrancy for elements on glass.
- Tint: stained-glass mapping, one primary action, do not tint everything.
- Shapes: fixed, capsule, concentric; nested radii; optical centering.
- Grouping: by function and frequency; shared glass; separate primary actions.
- Navigation: floating tab bars/sidebars, minimize on scroll, search role, toolbar grouping.
- Scroll edge: soft vs. hard, one per view, not decorative.
- Sheets/menus: inset half sheets, opaque full sheets, pop from source, dimming for modality.
- Icons/typography: monochrome symbols, title-style section headers, concise labels.
- Platform translation table: web, SwiftUI, design tool.
- **Portable application:** dashboard (glass on global navigation/filters, never on data cards), marketing page (glass on floating nav/CTA over media, never on content sections), static/print design (use Light/Layer/Liquid as composition rules; don't fake refraction without a backdrop), design critique (run the seven-criteria audit).
- Anti-pattern gallery in prose: glass cards, glass-on-glass, rainbow tints, blur without rim, nested shadows.

- [ ] **Step 4: Run tests and commit**

Run: `node --test scripts/content.test.mjs` and `node scripts/validate.mjs`
Expected: PASS.

```bash
git add references/philosophy.md references/design-language.md scripts/content.test.mjs
git commit -m "docs: add liquid glass philosophy and design language"
```

---

### Task 4: Motion, audit, and sources references

**Files:**
- Create: `references/motion.md`
- Create: `references/audit-checklist.md`
- Create: `references/sources.md`
- Modify: `scripts/content.test.mjs`

**Interfaces:**
- Consumes: Light/Layer/Liquid vocabulary.
- Produces: motion grammar, pass/fail audit, annotated source list.

- [ ] **Step 1: Add failing tests**

Assert `references/motion.md` contains: `flex`, `gel`, `merge`, `morph`, `materialize`, `pop`, `recede`, `interruptible`, `reduced motion`, and a timing/easing table with at least three duration ranges.

Assert `references/audit-checklist.md` contains: `4.5:1`, `3:1`, `24`, `focus`, `glass budget`, `reduce transparency`, `reduce motion`, `fallback`, `performance`, and a scoring rubric with seven criteria.

Assert `references/sources.md` contains at least 12 `https://` URLs, including Apple HIG, the Liquid Glass overview, at least three WWDC25 sessions, the SwiftUI custom-views article, and MDN.

Run: `node --test scripts/content.test.mjs`
Expected: FAIL.

- [ ] **Step 2: Write the three references**

`references/motion.md`:
- Motion is material behavior, not decoration.
- Verbs with triggers, durations, easing, and reduced-motion behavior: press flex (120–180ms), release gel (220–320ms), merge/split (240–380ms), morph (320–520ms), materialize (220–360ms), pop-from-source (260–420ms), recede (240–360ms), tab minimize (scroll-linked, 180–280ms).
- Easing: `cubic-bezier(0.32, 0.72, 0, 1)` for settle; `cubic-bezier(0.2, 0.9, 0.2, 1)` for entrance; subtle overshoot only on release; no infinite bounce.
- Interruptibility: motion follows the gesture; never block input; settle from the current velocity.
- Light response: glow spreads from the touch point; nearby glass brightens; keep it subtle.
- Reduced motion: remove elastic/overshoot, shorten to a crossfade or instant state, keep state change legible.
- Web mapping: CSS transitions/WAAPI, transform/opacity only, no animated `backdrop-filter`; SwiftUI mapping: springs, `.glassEffectTransition`, `withAnimation`; design tool mapping: smart animate/prototype.

`references/audit-checklist.md`:
- Seven criteria: layer clarity, optical behavior, restraint, legibility, motion behavior, geometry, accessibility/performance.
- 0–2 scoring per criterion with concrete pass/fail descriptions.
- WCAG 2.2 AA: 4.5:1 body, 3:1 large text and UI boundaries, visible focus, 24×24 targets.
- Glass budget checks.
- Reduced transparency/contrast/motion checks.
- Fallback and performance checks.
- A "ship / revise / remove the glass" decision rule.

`references/sources.md`:
- Annotated list, grouped: Apple documentation, WWDC sessions, web platform references, independent implementations/prior art.
- For each: URL, what it supports, access date `2026-12-03`.
- State that independent implementations are studied for technique, not copied.

- [ ] **Step 3: Run tests and commit**

Run: `node --test scripts/content.test.mjs` and `node scripts/validate.mjs`
Expected: PASS.

```bash
git add references/motion.md references/audit-checklist.md references/sources.md scripts/content.test.mjs
git commit -m "docs: add motion grammar, audit checklist, and sources"
```

---

### Task 5: Web and Apple implementation references

**Files:**
- Create: `references/implementation-web.md`
- Create: `references/implementation-apple.md`
- Modify: `scripts/content.test.mjs`

**Interfaces:**
- Consumes: optics/motion vocabulary from Tasks 3–4.
- Produces: concrete implementation recipes used by the demo (Task 8–9) and by agents.

- [ ] **Step 1: Add failing tests**

Assert `references/implementation-web.md` contains: `backdrop-filter`, `feDisplacementMap`, `feImage`, `url(#`, `prefers-reduced-transparency`, `prefers-contrast`, `prefers-reduced-motion`, `@supports`, `Tier 1`, `Tier 2`, `performance`.

Assert `references/implementation-apple.md` contains: `glassEffect`, `GlassEffectContainer`, `glassEffectID`, `glassEffectTransition`, `ConcentricRectangle`, `scrollEdgeEffectStyle`, `backgroundExtensionEffect`, `not compiled`, `iOS 26`, `December 2026`.

Run: `node --test scripts/content.test.mjs`
Expected: FAIL.

- [ ] **Step 2: Write `references/implementation-web.md`**

Cover:
- Tier 1 fallback: blur, saturate, tint, inset rim, outer shadow, border; exact token ranges.
- Tier 2 lens: rounded-rect SDF, inward displacement, bevel/falloff, map encoding (R/G offset, 128 neutral), `feImage` + `feDisplacementMap`, `filterUnits="objectBoundingBox"`, `primitiveUnits="userSpaceOnUse"`, `color-interpolation-filters="sRGB"`, `preserveAspectRatio="none"`, `scale = 2 * maxDisplacement`.
- Feature detection and fallback; Safari/Firefox caveat.
- Accessibility media queries and the "reduce effects" path.
- Performance: cap map size, rebuild on resize with debounce, pause offscreen/hidden, limit simultaneous filters, animate transform/opacity only, avoid backdrop-root traps (`opacity`, `filter`, `mask`, `clip-path` on ancestors).
- A minimal CSS recipe and a minimal JS attach snippet.
- A "do not" list: no `filter: blur()` on the glass element, no glass-on-glass, no animated blur radius, no white 1px border as the only edge.

- [ ] **Step 3: Write `references/implementation-apple.md`**

Cover:
- Standard components first: `NavigationSplitView`, `TabView`, toolbars, sheets, `.buttonStyle(.glass/.glassProminent)`.
- Custom: `.glassEffect(.regular.tint(...).interactive(), in:)`.
- Grouping/morph: `GlassEffectContainer(spacing:)`, `.glassEffectID`, `.glassEffectTransition(.matchedGeometry/.materialize)`.
- Geometry: `ConcentricRectangle`, `.containerConcentric`, capsule for touch-first.
- Edge-to-edge: `.backgroundExtensionEffect()`, `.scrollEdgeEffectStyle(_:for:)`.
- Current-version note: iOS 26+/macOS Tahoe 26+, 2027 refinements, verify current SDK.
- Short doc-derived snippets, marked **reference snippets; not compiled in this repo; verify against the current SDK**.
- Accessibility: Reduce Transparency, Increase Contrast, Reduce Motion; avoid custom backgrounds that block system effects.

- [ ] **Step 4: Run tests and commit**

Run: `node --test scripts/content.test.mjs` and `node scripts/validate.mjs`
Expected: PASS.

```bash
git add references/implementation-web.md references/implementation-apple.md scripts/content.test.mjs
git commit -m "docs: add web and Apple implementation recipes"
```

---

### Task 6: Research analysis with evidence status

**Files:**
- Create: `docs/research/liquid-glass-analysis.md`
- Modify: `scripts/content.test.mjs`

**Interfaces:**
- Consumes: all references.
- Produces: the public research artifact that justifies the skill's claims.

- [ ] **Step 1: Add failing tests**

Assert the research doc contains:
- `December 2026`, `WWDC25`, `2027`
- `Apple-documented`, `working heuristic`
- a Markdown table with at least 8 rows and the columns `Claim | Status | Source | Note`
- at least 10 `https://` URLs
- sections `Philosophy`, `Design anatomy`, `Motion grammar`, `Limits`, `Sources`
- the phrase `not affiliated with Apple`

Run: `node --test scripts/content.test.mjs`
Expected: FAIL.

- [ ] **Step 2: Write the research analysis**

Sections:
1. **Version note:** current as of Dec 2026; WWDC25 foundation; 2027 refinements.
2. **Origins:** Aqua → iOS 7 → iPhone X → Dynamic Island → visionOS → Liquid Glass.
3. **Philosophy:** meta-material, light-bending, content-first, optical integrity, honesty, broader Apple principles.
4. **Design anatomy:** functional layer, variants, tint, shapes, grouping, navigation, scroll edge, sheets, icons.
5. **Motion grammar:** flex, gel, merge, morph, materialize, pop, recede, scroll, reduced motion.
6. **Evidence table:** at least 10 claims with status and source. Use short quotes from Apple docs/transcripts for Apple-documented rows. Mark glass budget, 15% viewport, and numeric web defaults as working heuristics.
7. **What transfers / what does not:** web CSS/SVG approximation vs. Apple's real-time rendering, device motion, system frameworks.
8. **Limits and critiques:** legibility, performance, accessibility, glass-everywhere misuse, browser support.
9. **Sources:** grouped links with access dates.

- [ ] **Step 3: Run tests and commit**

Run: `node --test scripts/content.test.mjs` and `node scripts/validate.mjs`
Expected: PASS.

```bash
git add docs/research/liquid-glass-analysis.md scripts/content.test.mjs
git commit -m "docs: add evidence-backed liquid glass research"
```

---

### Task 7: Lens engine and unit tests

**Files:**
- Create: `demo/lens.test.mjs`
- Create: `demo/lens.js`

**Interfaces:**
- Consumes: nothing at runtime.
- Produces:
  - `roundedRectSDF(x, y, width, height, radius): number`
  - `computeDisplacementField({ width, height, radius, bevel?, maxDisplacement?, falloff?, mapSize? }): { width, height, data: Uint8ClampedArray, maxDisplacement: number }`
  - `buildFilterMarkup(id, dataUrl, scale, { blur? }): string`
  - `supportsLens(): boolean`
  - `attachLens(element, options?): { update(options?): void, destroy(): void }`

- [ ] **Step 1: Write the failing tests**

In `demo/lens.test.mjs`:
- `roundedRectSDF(100, 50, 200, 100, 20) < 0` (center inside).
- `roundedRectSDF(-10, 50, 200, 100, 20) > 0` (outside).
- `roundedRectSDF(100, 0, 200, 100, 20)` is approximately `0` (edge).
- `computeDisplacementField({ width: 200, height: 100, radius: 20, bevel: 24, maxDisplacement: 18, mapSize: 100 })` returns `width === 100`, `height === 50`, `data.length === 100 * 50 * 4`, and `maxDisplacement === 18`.
- The center pixel is neutral: R and G within 128 ± 2, alpha 255.
- At least one rim pixel has R or G outside 128 ± 4.
- `buildFilterMarkup('lg-test', 'data:image/png;base64,abc', 36)` contains `<filter id="lg-test"`, `feImage`, `feDisplacementMap`, `scale="36"`, `xChannelSelector="R"`, `yChannelSelector="G"`, `color-interpolation-filters="sRGB"`.
- Invalid `width <= 0` throws `RangeError`.

Run: `node --test demo/lens.test.mjs`
Expected: FAIL because the exports are missing.

- [ ] **Step 2: Implement `demo/lens.js`**

Implementation requirements:
- `roundedRectSDF` uses the standard rounded-box SDF; supports uniform radius, clamps radius to half the short side.
- Field dimensions: scale the larger dimension to `mapSize`, preserve aspect ratio, minimum 2px.
- Depth = `-sdf`; only pixels with `0 <= depth < bevel` get displacement.
- Falloff: `t = 1 - depth / bevel`, `amount = maxDisplacement * Math.pow(t, falloff)`.
- Inward normal from the SDF gradient (sample ±0.5px); normalize; if zero, no displacement.
- Encode R/G as `128 + nx * amount / maxDisplacement * 127`, clamped 0–255; B = 128; alpha = 255.
- Neutral outside the bevel.
- `buildFilterMarkup` returns a filter string with `filterUnits="objectBoundingBox"`, `primitiveUnits="userSpaceOnUse"`, `x="0" y="0" width="1" height="1"`, an `feImage` with the data URL and `preserveAspectRatio="none"`, an optional `feGaussianBlur`, and `feDisplacementMap` with `scale`, `xChannelSelector="R"`, `yChannelSelector="G"`.
- `supportsLens()` returns true only for Chromium-like browsers that render SVG backdrop filters; do not claim support for Safari/Firefox.
- `attachLens` creates/reuses a hidden `<svg>` host, builds a map canvas, sets `--lens: url(#id)` on the element, and rebuilds on `ResizeObserver` with a 120ms debounce. `destroy()` removes the filter and the variable.
- Map resolution cap: 256px longest side; `bevel` default 24, `maxDisplacement` default 18, `falloff` default 1.8.

Run: `node --test demo/lens.test.mjs`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add demo/lens.js demo/lens.test.mjs
git commit -m "feat: add SVG displacement lens engine"
```

---

### Task 8: Demo shell and visual system

**Files:**
- Create: `demo/index.html`
- Create: `demo/styles.css`
- Modify: `demo/app.js` (minimal boot only)

**Interfaces:**
- Consumes: `demo/lens.js` exports from Task 7.
- Produces: the DOM contract used by Task 9: `.device`, `#aurora`, `#appScroll`, `#toolbar`, `#tabbar`, `#playPill`, `#cluster`, `#clusterToggle`, `#sheet`, `#sheetScrim`, `#sheetClose`, `#sheetExpand`, `#menu`, `#shareButton`, `#moreButton`, `#panel`, `#panelToggle`, and `data-lens` / `data-adapt` attributes.

- [ ] **Step 1: Write the static shell**

`demo/index.html`:
- `main.lab` with `section.device-wrap > div.device > canvas#aurora + div.app`.
- Inside `.app`: `div#scrollEdge`, `header#toolbar.glass[data-lens][data-adapt="flip"]`, `div#appScroll`, `section#hero`, `section#cards`, `nav#tabbar.glass[data-lens][data-adapt="flip"]`, `div#playPill.glass[data-lens][data-adapt="flip"]`, `div#cluster.glass[data-lens][data-adapt="flip"]`, `div#sheetScrim`, `section#sheet.glass[data-adapt="stable"]` (Tier 1, no lens), `div#menu.glass[data-adapt="flip"]` (Tier 1, no lens).
- `aside#panel` with controls: material (regular/clear/off), refraction on/off, backdrop (light/dark/mixed), reduce transparency, increase contrast, reduce motion, annotate.
- `button#panelToggle` for mobile.
- Inline SVG icons only; no external assets.
- Content: a fake ambient-photo app called "Lumen" with a hero, a few moment cards, tab labels Library/Albums/Profile/Search (search at the trailing end), a play pill, a share sheet, a more menu. Original copy; no Apple trademarks beyond descriptive text.

`demo/styles.css`:
- Design tokens: ink, muted ink, accent, radii, spacing, glass blur/saturation/tint, shadows.
- Desktop lab layout: device frame 400×820 centered, panel 320px beside it; page background neutral.
- Mobile (< 900px): device fills viewport; panel becomes a bottom drawer; `#panelToggle` visible.
- Glass base: `background: rgb(var(--tint) / var(--tint-a))`, `backdrop-filter: blur(var(--glass-blur)) saturate(var(--glass-sat)) var(--lens,)`, rim inset shadows, outer shadow, border.
- Tone variants: `[data-tone="dark"]` light ink, `[data-tone="light"]` dark ink.
- Shapes: toolbar capsule/rounded 22px, tab bar capsule, sheet 28px top corners, cards not glass.
- Content layer: cards with solid/soft backgrounds, no glass.
- Focus-visible outlines, 44px hit areas, reduced-motion and reduced-transparency media queries.
- No `filter`/`opacity` on ancestors of glass (backdrop-root trap).

`demo/app.js`: boot only; draw one static aurora frame so the shell is visible; no interactions yet.

- [ ] **Step 2: Verify the shell in the browser**

Start: `python3 -m http.server 4173` from the repo root.
Use the in-app browser (load the browser skill first) to open `http://localhost:4173/demo/`.

Check:
- Desktop 1440×900: device frame and panel side by side, no horizontal scroll.
- Mobile 390×844: device fills width, panel toggle visible.
- Console: no errors.
- Computed styles: `.glass` has a `backdrop-filter` containing `blur`; no `.glass` is nested inside another `.glass`.
- Screenshot both sizes for the task record.

Expected: PASS. If the browser tool is unavailable, record the exact manual check and continue; the final verification task must still render it.

- [ ] **Step 3: Commit**

```bash
git add demo/index.html demo/styles.css demo/app.js
git commit -m "feat: add responsive liquid glass demo shell"
```

---

### Task 9: Demo interactions

**Files:**
- Modify: `demo/app.js`
- Modify: `demo/styles.css`
- Modify: `demo/index.html` (ARIA attributes only)

**Interfaces:**
- Consumes: `attachLens`, `computeDisplacementField`, `buildFilterMarkup` from Task 7; DOM contract from Task 8.
- Produces: `window.__demo` with `{ getState(), setMaterial(value), setRefraction(value), setBackdrop(value), openSheet(), closeSheet(), toggleSheetSize(), openMenu(), closeMenu(), toggleCluster(), contrastReport() }` for Task 10 and final verification.

- [ ] **Step 1: Implement the aurora and adaptive sampling**

- Canvas fills the device; draw 5–7 slow radial blobs with a light region and a dark region. Use `requestAnimationFrame`; pause on `document.hidden`.
- `sampleBackdrop()` every 250ms: draw the canvas into a 96×? offscreen canvas, average RGB/luma under each `[data-adapt]` element, set `--luma`, `--avg-r/g/b`, and `data-tone` (`flip` elements flip at luma 0.55; `stable` elements keep their tone but update tint alpha).
- Set `--tint-a` from luma (range 0.10–0.30); keep the tint color near the sampled average, desaturated.
- Expose `window.__demo.sampleBackdrop()` for testing.

- [ ] **Step 2: Implement scroll, tab bar, and play pill**

- On `#appScroll` scroll (rAF-throttled): toggle `.scrolled` on `.app`; set `#scrollEdge` opacity; if scrolling down past 48px, add `.compact` to `#tabbar` and `#playPill`; if scrolling up, remove.
- `.compact` tab bar shrinks labels and height; the play pill's content becomes inline with the tab bar. Do **not** leave two glass surfaces overlapping: when compact, the pill either joins the tab bar's shared surface or drops its own glass and becomes content on the tab bar. No glass-on-glass.
- Transitions are interruptible and respect reduced motion. Update `aria-expanded` on controls as needed.

- [ ] **Step 3: Implement press feedback, cluster morph, sheet, and menu**

- Pointerdown on `.glass`: add `.pressed`, set `--px`/`--py` from the event; pointerup/cancel removes after 180ms. CSS: scale 0.97, brightness 1.06, radial glow at the touch point; reduced motion disables scale.
- `#cluster` starts as one round button; click toggles `.open`; the same glass background expands to a 3-button pill; children crossfade/slide; `aria-expanded` updates. No nested glass.
- `#sheet`: share button opens; scrim fades; sheet translates up to half height (55%); "Expand" toggles `.full` (92%) and increases tint opacity; close button/Escape/backdrop click closes; focus moves into the sheet and returns to the source; basic focus trap.
- `#menu`: more button opens; position near the source button using its bounding rect; set `transform-origin` to the source; animate scale/opacity/translate; close on outside click/Escape; `aria-expanded` updates.
- Pop-from-source: sheet and menu use the source button's rect; no bottom-edge slide for the menu.

- [ ] **Step 4: Implement the control panel and lens boot**

- Material radio: regular (default), clear (only allowed when backdrop is media-rich; demo shows dimming), off (no glass, solid surfaces).
- Refraction toggle: attach/detach lenses; when off, CSS fallback remains.
- Backdrop: light/dark/mixed palette.
- Reduce transparency: add `.reduce-transparency` to `.device`; glass becomes 85–95% opaque, lens off, blur off.
- Increase contrast: add `.high-contrast`; solid ink, 2px border, stronger focus.
- Reduce motion: add `.reduce-motion`; transitions ≤ 0.01ms, no press scale, no elastic.
- Annotate: toggle labels pointing at lensing, rim light, grouping, adaptation, motion.
- On boot, attach lenses to the four primary targets (toolbar, tab bar, player, cluster) if supported and refraction is on; set `--lens` only when supported. The sheet and menu stay Tier 1.

- [ ] **Step 5: Verify interactions in the browser**

For each check, use `window.__demo`:
- `getState()` returns defaults (`material: "regular"`, `refraction: true`, `sheetOpen: false`, `menuOpen: false`, `clusterOpen: false`).
- Click share → `sheetOpen === true`; press Escape → `false`.
- Click more → `menuOpen === true`; click outside → `false`.
- Click cluster → `clusterOpen === true`; click again → `false`.
- Scroll down 200px → tab bar has `.compact`; scroll up → removed.
- Toggle refraction off → no element has a `--lens` value; fallback blur remains.
- Resize desktop→mobile → panel becomes a drawer; no console errors.
- Screenshot each state (toolbar, tab bar, sheet, menu, cluster).

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add demo/app.js demo/styles.css demo/index.html
git commit -m "feat: add liquid glass demo interactions and adaptation"
```

---

### Task 10: Accessibility, contrast, and performance pass

**Files:**
- Modify: `demo/app.js`
- Modify: `demo/styles.css`
- Modify: `demo/index.html`
- Create: `docs/research/accessibility-report.md`

**Interfaces:**
- Consumes: `window.__demo` from Task 9.
- Produces: `contrastReport()` returning `Array<{ label, ratio, threshold, pass }>`; a written accessibility report.

- [ ] **Step 1: Implement `contrastReport()`**

For each key text element (toolbar title, tab labels, primary button, sheet title/body, menu items, card text):
- Composite the sampled backdrop average with the glass tint at its current alpha.
- Compute the WCAG contrast ratio against the text color.
- Use thresholds: 4.5 for body, 3 for large text (≥ 24px or ≥ 18.66px bold) and UI boundaries.
- Return label, ratio, threshold, pass.

- [ ] **Step 2: Add the accessibility media queries and toggles**

- `@media (prefers-reduced-transparency: reduce)` → opaque glass, no lens, no blur.
- `@media (prefers-contrast: more)` → solid ink, stronger border, visible focus.
- `@media (prefers-reduced-motion: reduce)` → no elastic, 0.01ms transitions, no press scale.
- Ensure the demo toggles mirror the media queries for testing.
- Focus-visible on every control; `aria-label` on icon-only buttons; `aria-expanded` on toggles; target sizes ≥ 24×24 (prefer 44×44).
- No text over the busiest aurora region below 4.5:1; if it fails, raise tint alpha, add a local dimming layer, or move the text.

- [ ] **Step 3: Verify with the browser**

- `window.__demo.contrastReport()` → every `pass === true`; record the ratios.
- Emulate `prefers-reduced-motion: reduce` → transitions ≤ 0.01ms; no press scale.
- Emulate `prefers-reduced-transparency: reduce` → no `backdrop-filter` / no `--lens`.
- Emulate `prefers-contrast: more` → border and ink change.
- Toggle refraction off → fallback remains readable.
- Scroll rapidly → no console errors; no long tasks over 50ms in the Performance panel (or record a caveat).
- Screenshot desktop and mobile with the busiest backdrop.

- [ ] **Step 4: Write `docs/research/accessibility-report.md`**

Record:
- The standard (WCAG 2.2 AA).
- Each text element, measured ratio, threshold, pass/fail.
- Reduced-motion/transparency/contrast results.
- Browser/version used.
- Known limitations of approximate backdrop sampling.

- [ ] **Step 5: Commit**

```bash
git add demo/app.js demo/styles.css demo/index.html docs/research/accessibility-report.md
git commit -m "fix: meet WCAG 2.2 AA and add accessibility report"
```

---

### Task 11: README, demo guide, and public-facing copy

**Files:**
- Modify: `README.md`
- Create: `demo/README.md`
- Modify: `references/sources.md` if needed

**Interfaces:**
- Consumes: everything above.
- Produces: install/run instructions and the public face of the repo.

- [ ] **Step 1: Write `README.md`**

Include:
- What it is and why it exists (judgment, not glassmorphism).
- The three lenses in one short table.
- Install: copy `SKILL.md` + `references/` into `~/.config/opencode/skills/liquid-glass/`; or point an agent at the repo.
- Use: example prompts ("Apply Liquid Glass to this dashboard", "Review this glass UI").
- Repo map.
- Demo: `python3 -m http.server 4173`, open `/demo/`; browser support; what to try.
- Evidence labels and sources.
- Limitations and disclaimer: independent educational project, not affiliated with Apple; "Liquid Glass" is Apple's term.
- License: MIT.

- [ ] **Step 2: Write `demo/README.md`**

Include:
- How to run.
- What each control does.
- What to look for: lensing, rim light, adaptive tone, scroll edge, tab minimize, merge/morph, sheet/menu origin, fallback, reduced settings.
- Browser support: Chromium for SVG lens; Safari/Firefox fallback.
- The measured contrast summary and a link to the accessibility report.

- [ ] **Step 3: Validate links and run the suite**

Run: `node scripts/validate.mjs` and `npm test`
Expected: PASS. Manually click every relative link in the README.

- [ ] **Step 4: Commit**

```bash
git add README.md demo/README.md references/sources.md
git commit -m "docs: add public README and demo guide"
```

---

### Task 12: Skill usability test and publication

**Files:**
- Create: `docs/research/skill-usability-test.md`
- Modify: `SKILL.md` or references only if the test exposes a real gap.

**Interfaces:**
- Consumes: the complete skill.
- Produces: a usability record, a public GitHub repo, a local installed copy, and a tag.

- [ ] **Step 1: Run the skill usability test**

Dispatch a fresh general-purpose subagent with only this brief and the repo path:

> You are an agent asked to "apply Liquid Glass to this settings dashboard." Read `<repo-root>/SKILL.md` and the references it points to. Produce a short implementation plan: which surfaces get glass, which variant, the optics values, the motion, and the accessibility checks. Do not write code. Report any place where the skill left you guessing.

Evaluate:
- Did it audit layers before choosing glass?
- Did it avoid glass on content cards and glass-on-glass?
- Did it choose regular/clear correctly?
- Did it specify optics and motion, not just blur?
- Did it include reduced settings and contrast checks?
- Did it cite the skill's rules rather than inventing them?

Record the result in `docs/research/skill-usability-test.md`, including any gaps and the fixes made. If the subagent invents a rule that contradicts the skill, tighten the skill; do not dismiss it.

- [ ] **Step 2: Final verification**

Run:
```bash
npm test
node scripts/validate.mjs
git status --short
```

Browser:
- Desktop 1440×900 and mobile 390×844.
- No console errors.
- `window.__demo.contrastReport()` all pass.
- Refraction off, reduced motion, reduced transparency, high contrast.
- Screenshots saved under `docs/research/screenshots/` if the browser tool supports saving; otherwise record the checks in the usability/accessibility docs.

- [ ] **Step 3: Publish**

```bash
gh repo create omarahmedZa/liquid-glass-skill --public --source=. --remote=origin --push
gh repo view omarahmedZa/liquid-glass-skill --json url,visibility
```

Expected: public repo URL. The `v1.0.0` tag is created after the final commit in Step 6, so it points at the verified state.

- [ ] **Step 4: Verify from a clean clone**

```bash
cd "$(mktemp -d)"
git clone git@github.com:omarahmedZa/liquid-glass-skill.git liquid-glass-skill-clone
cd liquid-glass-skill-clone
npm test
```

Expected: PASS. If the clone fails, fix the repo and push before continuing.

- [ ] **Step 5: Install the local skill**

```bash
mkdir -p ~/.config/opencode/skills/liquid-glass
cp -R SKILL.md references ~/.config/opencode/skills/liquid-glass/
```

Verify: `test -f ~/.config/opencode/skills/liquid-glass/SKILL.md` and frontmatter name `liquid-glass`.

- [ ] **Step 6: Commit any final changes and report**

```bash
git add -A
git commit -m "chore: final verification" || true
git push
git tag v1.0.0
git push origin v1.0.0
```

Verify: `git ls-remote --tags origin v1.0.0` returns the tag.

Report: public URL, tag, test results, contrast results, demo caveats, and the local install path.
