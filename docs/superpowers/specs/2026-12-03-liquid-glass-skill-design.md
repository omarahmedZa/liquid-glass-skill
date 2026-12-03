# Liquid Glass Skill — Design

Date: 2026-12-03
Status: Draft for approval
Repo: `omarahmedZa/liquid-glass-skill` (public)
License: MIT

## Intent

Build a portable agent skill that teaches an agent to **design with Apple's Liquid Glass as a material system**, not to sprinkle blur and borders on cards.

The skill must help an agent:

1. Decide whether Liquid Glass belongs in a given interface at all.
2. Place it in the correct functional layer, with the correct variant, tint, shape, and grouping.
3. Specify optics and motion in concrete, implementable terms.
4. Implement it on the web (CSS/SVG), in SwiftUI, or in a design tool.
5. Verify legibility, accessibility, fallbacks, and performance.
6. Explain the reasoning so a human can review the result.

The public repo also contains the research that supports the rules and a working browser demo that proves the rules are implementable.

## Why now

Most "Liquid Glass" material online is glassmorphism with a new name: a translucent white card, a blur, and a 1px border. That fails Apple's actual model in three ways:

- It treats glass as decoration in the content layer.
- It ignores the optics that make the material readable: edge lensing, specular rim light, adaptive shadow, stained-glass tint.
- It ignores the motion grammar: flex, merge, morph, materialize, and recede.

An agent given a vague "make it Liquid Glass" request will reproduce those mistakes unless the skill encodes judgment, not just CSS.

## Goals

- A single `SKILL.md` that an agent can load and follow end to end.
- Deep reference files for philosophy, design language, motion, web implementation, Apple-platform implementation, and audit.
- A dependency-free browser demo that demonstrates the rules in a realistic interface.
- A research analysis with citations to Apple's documentation and WWDC25 sessions.
- A repo that is legible to humans: README, license, disclaimer, source list.
- The skill is useful for **any design**: product UI, marketing page, dashboard, mobile app, or a design critique. Platform-specific recipes are translation layers, not the definition.

## Non-goals

- A pixel-perfect clone of iOS 26 or macOS Tahoe.
- A complete component library for every framework.
- A native iOS/macOS app.
- Copying Apple assets, SF Symbols, wallpapers, or proprietary code.
- Teaching "glassmorphism" as a synonym for Liquid Glass.
- Applying glass everywhere as a decorative theme.

## Anti-goals

The result is a failure if:

- The skill's first move is "add `backdrop-filter: blur()`".
- The demo looks like frosted cards on a gradient, with no lensing, rim light, or motion behavior.
- Glass is stacked on glass, or used on content tables/cards.
- Text contrast depends on the backdrop happening to be dark.
- Motion cannot be reduced or disabled.
- The skill only works for one framework or one visual style.

## Constraints

- **Agent-skill format:** `SKILL.md` with YAML frontmatter, concise enough to load, with progressive disclosure into `references/`.
- **Universal:** principles first; web and SwiftUI are implementation appendices.
- **Static demo:** runs from a simple static server (ES modules require HTTP); no build step, no external network dependencies.
- **Browser reality:** full edge refraction via SVG displacement works in Chromium; Safari/Firefox get a graceful blur + rim fallback.
- **No Apple assets:** original demo art, original icons, system fonts only.
- **Public and legal:** MIT license; clear disclaimer that this is an independent educational project, not affiliated with Apple; "Liquid Glass" is Apple's term, used descriptively.
- **Accessibility:** the demo and skill must address reduced transparency, increased contrast, reduced motion, and text contrast.

## Approaches considered

### A. Effect recipe library

A set of copy-paste CSS components: glass button, glass card, glass toolbar.

**Why rejected:** It answers "how" before "whether" and "where." It encourages glass in the content layer, which Apple explicitly warns against. It would make the agent a decorator, not a designer.

### B. Design-language skill + implementation references + demo (chosen)

A judgment-first skill built on three lenses (Light, Layer, Liquid), with a required audit before any code, concrete optics/motion specifications, and implementation recipes for web and SwiftUI. A demo proves the output.

**Why chosen:** It transfers to any design because the first half is platform-independent. The second half gives the agent enough specificity to ship, not just describe. The demo makes the rules testable and gives the public repo credibility.

### C. Native SwiftUI replica

A sample iOS 26 app using `glassEffect`, `GlassEffectContainer`, and morph transitions.

**Why rejected:** Valuable as an appendix, but not universal, requires Apple tooling, and cannot be verified in this environment. The skill should not depend on a platform most of its users may not target.

## Reviewer questions resolved

A fresh design-engineering reviewer read this document and raised five gaps. These are the calls, made before implementation:

1. **Currency.** The skill targets Liquid Glass **as documented in December 2026**, including Apple's 2027-release refinements (the user tint slider, inactive-window dimming, resizable iPhone, toolbar overflow behavior). The WWDC25 sessions are treated as the foundational explanation, not the last word. The research doc and SwiftUI appendix carry a version note and link to the current HIG, so the skill does not read as a stale WWDC25 snapshot.
2. **Evidence status.** Every doctrine claim is labelled **Apple-documented** or **working heuristic (synthesis)**. Apple-documented claims carry a source link and a short quote in the research doc. The glass budget, the 15% viewport heuristic, and any numeric web defaults are explicitly labelled synthesis. This avoids misattributing our rules to Apple.
3. **Demo shell.** The demo is genuinely responsive, not a cropped screenshot. Desktop: a centered device frame with the control panel beside it. Mobile: the device fills the viewport and the control panel becomes a bottom drawer. Interactions are touch-capable in both.
4. **SwiftUI appendix.** Short, documentation-derived snippets only, clearly marked "reference snippets; not compiled in this repo; verify against the current SDK." The appendix teaches API shape and intent; it does not pretend to be a buildable sample app. Verification claims are limited to the web demo and the skill's usability test.
5. **Accessibility standard.** The web demo and audit checklist target **WCAG 2.2 AA**: 4.5:1 for body text, 3:1 for large text and UI boundaries, visible focus, and 24×24 CSS px minimum targets (with exceptions per WCAG). The demo's glass tint must be strong enough to pass over the busiest aurora region. Native guidance defers to Apple's accessibility settings and HIG. This is a testable pass/fail standard, not "best effort."

## The design

### 1. Skill identity

- Skill id: `liquid-glass`
- Repo: `liquid-glass-skill`
- Frontmatter description: design and implement Apple-inspired Liquid Glass interfaces; decide where glass belongs, specify optics/geometry/motion, and ship accessible web or SwiftUI implementations.
- Trigger surface: "Liquid Glass", "Apple glass", "iOS 26 look", "frosted/translucent interface", "make this feel like Apple", "review this glass UI", "depth and hierarchy refresh".

### 2. Core doctrine: three lenses

Every recommendation in the skill traces back to one of three lenses.

**Light — the material is optical, not a fill.**
- Edge lensing/refraction: the rim bends the backdrop inward; the center stays clear.
- Specular highlights: a light source defines the silhouette; highlights travel with geometry and, where available, device motion.
- Adaptive shadow: shadow opacity rises over text and falls over flat light backgrounds.
- Stained-glass tint: a tint maps to backdrop luminance instead of being a flat overlay.
- Material thickness: larger glass elements read thicker — deeper shadow, stronger lensing, softer scattering.
- Light/dark adaptation: small elements flip tone with the backdrop; large elements do not flip abruptly.

**Layer — glass is a functional layer above content.**
- Glass belongs to navigation and controls that float above content, not to content cards, tables, or lists.
- Never glass on glass. Use fills, transparency, and vibrancy for elements on top of glass.
- Regular is the default. Clear is only for media-rich backdrops, with a dimming layer, and bold/bright content above it.
- Group by function and frequency; grouping is expressed by shared glass, not decoration.
- Tint is emphasis, not palette. One primary action per view; tint the background, not every label.
- Geometry is concentric: fixed, capsule, or concentric shapes; radii nest around a shared center.
- Hierarchy comes from layout and grouping, not borders and extra backgrounds.

**Liquid — motion is material behavior, not generic animation.**
- Press: the material flexes, energizes with light, and glows from the touch point.
- Release: gel-like return, subtle overshoot, no cartoon bounce.
- Merge/split: nearby glass shapes blend when within a spacing threshold; separate when they move apart.
- Morph: controls shape-shift between states on a single floating plane.
- Materialize/dematerialize: modulate lensing and light instead of fading a flat rectangle.
- Pop from source: menus, sheets, and action sheets originate from the control that triggered them.
- Recede: when focus moves deeper, glass becomes more opaque and grows slightly; when focus returns, it recedes.
- Scroll: tab bars minimize, toolbars stay legible via a scroll edge effect; content remains the star.

### 3. Operating workflow

The skill instructs the agent to run these steps in order. Code is not written until steps 0–4 are answered.

**Step 0 — Read the room.**
Platform, audience, brand, existing design system, content type, performance constraints, accessibility requirements. Identify what must not change.

**Step 1 — Map the layers.**
List content, navigation, transient controls, and decoration. Mark glass candidates. If there is no distinct floating functional layer, stop: Liquid Glass is not the right tool.

**Step 2 — Choose the material.**
For each candidate: none / regular / clear; tint or no tint; shape (fixed, capsule, concentric); grouping. Record why.

**Step 3 — Specify the optics.**
Backdrop blur/saturation, lens behavior, rim light, shadow, tint mapping, light/dark adaptation, thickness. Give implementable values, not adjectives.

**Step 4 — Specify the motion.**
Use verbs: flex, merge, morph, materialize, pop, recede. Define trigger, duration, easing, and reduced-motion behavior. No infinite decorative motion.

**Step 5 — Implement.**
Web: CSS first, SVG lens second, fallback always. SwiftUI: standard components first, `glassEffect` only for custom elements. Design tool: layer recipes and tokens.

**Step 6 — Verify.**
Contrast, reduced transparency, increased contrast, reduced motion, performance, fallback, and a "glass budget" check.

**Step 7 — Document.**
Tokens, rationale, do/don't examples, and the conditions under which the glass should be removed.

### 4. Glass budget (heuristic, explicitly not an Apple rule)

- At most one floating navigation layer per view.
- At most two glass surfaces in a visual stack.
- No glass on glass.
- No glass on content cards, tables, lists, or long text blocks.
- At most one tinted primary action per view; status tints are exceptions.
- Glass should cover a minority of the viewport; if it covers more than roughly 15%, the hierarchy is probably inverted.
- If removing the glass does not hurt hierarchy, remove it.

These are guardrails for the agent, not claims about Apple's internal rules.

### 5. Web implementation recipe

**Tier 1 — universal fallback (all modern browsers):**
- `backdrop-filter: blur(2–12px) saturate(160–180%) brightness(...)`.
- Tint layer via `background: rgba(...)` or `color-mix`.
- Rim light via inset `box-shadow` (top-left bright, bottom-right softer) plus a hairline border.
- Outer shadow with low opacity; increase over busy/text areas.
- Text color chosen for contrast, with a subtle shadow only when needed.

**Tier 2 — Chromium edge lens (progressive enhancement):**
- Generate a displacement map from a rounded-rect signed distance field.
- Offset samples inward near the rim with a falloff; encode X/Y into R/G and rim light into B.
- Apply with `feImage` → `feDisplacementMap` through `backdrop-filter: url(#id)`.
- Optional chromatic dispersion: separate R/G/B displacement strengths, recomposite.
- Update the map on resize with `ResizeObserver`; cap map resolution; pause offscreen.
- Feature-detect; if unsupported, keep Tier 1.

**Tier 3 — not required:**
- WebGPU/WebGL full lens simulation. Mention as a future path, not a dependency.

**Performance rules:**
- Never animate `backdrop-filter`; animate transform/opacity of content and overlays.
- Limit simultaneous lens filters (demo: ≤ 4).
- Prefer one shared SVG filter per size class where possible.
- Respect `prefers-reduced-transparency`, `prefers-contrast`, `prefers-reduced-motion`.
- Provide a "reduce effects" path that replaces lensing with blur and removes elastic motion.

### 6. SwiftUI implementation recipe (appendix)

- Standard components first: `NavigationSplitView`, `TabView`, toolbars, sheets, `.buttonStyle(.glass)` / `.glassProminent`.
- Custom: `.glassEffect(.regular.tint(...).interactive(), in: shape)`.
- Group nearby effects: `GlassEffectContainer(spacing:)`.
- Morph: `.glassEffectID(_:in:)`, `.glassEffectTransition(.matchedGeometry/.materialize)`.
- Geometry: `ConcentricRectangle`, `.containerConcentric`, capsule for touch-first layouts.
- Edge-to-edge: `.backgroundExtensionEffect()`, `.scrollEdgeEffectStyle(_:for:)`, safe areas.
- Accessibility: test Reduce Transparency, Increase Contrast, Reduce Motion; avoid custom backgrounds that block system effects.
- Note: APIs are iOS 26+/macOS Tahoe 26+; the 2027 releases refine the appearance and add the user tint slider. The appendix is written against the current documentation and says so.
- Snippets are short and doc-derived, marked **reference snippets; not compiled in this repo**. The appendix is API/pattern-level teaching, not a claim of a buildable sample app.

### 7. Demo specification

A single-page "Liquid Glass Lab" that doubles as the skill's visual proof.

**Shell:** responsive by design.

- **Desktop (≥ 900px):** a centered device frame (roughly 400×820) with the fake app inside, and a solid control panel beside it. The panel is not glass, to avoid glass-on-glass.
- **Mobile (< 900px):** the app fills the viewport; the control panel becomes a bottom drawer opened by a gear button. The drawer uses a solid surface, not glass.
- **Touch and pointer:** all interactions work with touch, mouse, and keyboard; focus is visible.

**Scene:** an original animated aurora/abstract backdrop rendered on a canvas, with a light and dark region so adaptation is visible. No Apple wallpapers or trademarks.

**Interface:**
- Floating top toolbar: back, title, grouped icon actions, one tinted primary action.
- Edge-to-edge content that scrolls beneath the toolbar, with a soft scroll edge effect.
- Bottom tab bar with four tabs + a search tab; minimizes on scroll down and expands on scroll up.
- A "Now Playing" accessory pill above the tab bar that merges into the tab bar when minimized.
- A glass action cluster (three buttons) that expands from one source button with a morph, and merges/splits based on spacing.
- A sheet that pops from a toolbar button: half-height inset with dimming; expands to full height and becomes more opaque.
- A menu that pops from its source control.
- A glass control panel outside the app frame with toggles:
  - Refraction on/off (Tier 2 vs Tier 1)
  - Regular / Clear
  - Light / dark backdrop region
  - Reduce transparency
  - Increase contrast
  - Reduce motion
- A small "why this is not glassmorphism" annotation layer that can be toggled, pointing at lensing, rim light, grouping, adaptation, and motion. This is teaching UI, not part of the fake app.

**Behavior:**
- Pointer press flexes and lights the glass; release springs back.
- Tab bar minimize/expand is scroll-linked and interruptible.
- Merge/morph uses a shared glass blob with content crossfade; no fake gooey filter on text.
- Sheet/menu originate from their source button (transform-origin/clip-path), not from the screen edge.
- Backdrop luminance sampling drives light/dark ink and tint alpha for each glass surface; sampling is throttled and paused when hidden.
- All motion respects the reduce-motion toggle and the OS media query.
- All effects degrade to Tier 1 when refraction is off or unsupported.

**Files:**
- `demo/index.html`
- `demo/styles.css`
- `demo/app.js`
- `demo/lens.js`
- `demo/README.md` (how to run, what to look for, browser support)

### 8. Research document

`docs/research/liquid-glass-analysis.md` covers:

- Version note: current as of December 2026; WWDC25 is the foundation, the 2027-release refinements are included.
- Origins: Aqua → iOS 7 blurs → iPhone X fluidity → Dynamic Island → visionOS → Liquid Glass.
- Philosophy: meta-material, light-bending, content-first hierarchy, optical integrity, honesty of materials. This section also connects Liquid Glass to Apple's broader design principles (purpose, agency, responsibility, familiarity, flexibility, simplicity, craft, delight) so the skill does not treat the material as a standalone theme.
- Design anatomy: functional layer, regular/clear, tint, shapes/concentricity, grouping, navigation, scroll edge, sheets, icons.
- Motion grammar: flex, gel, merge, morph, materialize, pop, recede, scroll behavior, accessibility.
- Evidence table: claim, status (**Apple-documented** or **working heuristic**), source link, short quote or rationale. The glass budget and numeric web defaults are marked as synthesis.
- What transfers to non-Apple platforms and what does not (real-time rendering, device motion, system frameworks).
- Limitations and critiques: legibility, performance, accessibility, "glass everywhere" misuse.
- Source list with URLs and access dates.

### 9. Repo layout

```
liquid-glass-skill/
  README.md
  LICENSE
  SKILL.md
  references/
    philosophy.md
    design-language.md
    motion.md
    implementation-web.md
    implementation-apple.md
    audit-checklist.md
    sources.md
  demo/
    index.html
    styles.css
    app.js
    lens.js
    README.md
  docs/
    research/liquid-glass-analysis.md
    superpowers/specs/2026-12-03-liquid-glass-skill-design.md
```

### 10. Verification plan

- **Skill structure:** frontmatter parses; all reference links resolve; `SKILL.md` stays under a reasonable length and defers detail to references.
- **Skill usability:** give a fresh subagent only the skill and a sample brief ("apply Liquid Glass to this dashboard"); check that it audits first, chooses variants correctly, and produces implementable optics/motion without glass-on-glass.
- **Demo:** open in Chromium; no console errors; screenshot desktop and mobile; test each toggle; test scroll, merge/morph, sheet, menu.
- **Fallback:** force Tier 1 and confirm the interface remains legible and coherent.
- **Accessibility:** emulate reduced motion, reduced transparency, increased contrast. Check WCAG 2.2 AA: 4.5:1 body text, 3:1 large text and UI boundaries, visible focus, 24×24 minimum targets. Check text contrast over the busiest backdrop region, not just the calm one. Provide a contrast report with the measured ratios.
- **Performance:** no long tasks during scroll; lens filters limited; animations transform/opacity only.
- **Repo:** README instructions work from a clean clone; license and disclaimer present; public push verified.

## Decisions made

- Repo scope: skill + demo + docs.
- Platform coverage: universal, with web and SwiftUI appendices.
- Repo name: `liquid-glass-skill`.
- License: MIT.
- Demo is static and dependency-free.
- No Apple assets; original art and icons.
- The skill leads with judgment and uses CSS/SwiftUI as implementation detail.
- Current as of December 2026, with a version note; WWDC25 is the foundation, not the final word.
- Every claim labelled Apple-documented or working heuristic.
- Demo is responsive: desktop device frame + side panel; mobile full-screen app + bottom drawer.
- SwiftUI appendix is short, doc-derived, and marked uncompiled.
- Web demo and audit checklist target WCAG 2.2 AA.
- After the repo is public, install a copy of the skill at `~/.config/opencode/skills/liquid-glass` so it is immediately usable in this environment.

## Left to the builder

- Exact visual theme, copy, icon shapes, and layout of the demo.
- Exact lens-map resolution, filter parameters, and timing values within the specified ranges.
- Whether to add a tiny build/validation script; not required.
- Whether to deploy GitHub Pages; not in scope for this approval.
- Exact wording of the README and research document.

## Post-approval addition (2026-12-03)

The skill usability test found a real gap: the approved "universal" scope had web and SwiftUI appendices but no Android/Compose path. Android has no system Liquid Glass and `Modifier.blur` does not blur the backdrop, so an Android agent had to invent the entire strategy.

Added during execution, within the approved universal goal:

- `references/implementation-android.md` — Tier A scrim + tint + rim, Tier B Haze/`RenderEffect` blur, Android tokens, geometry, motion, accessibility, performance, palette, and migration.
- A short Android quick-rules section and reference link in `SKILL.md`.
- Android sources, README map entry, and content tests.
- Clarifications for settings forms, transient menu overlap, ambient motion, the high-alpha threshold, and product decisions that reject the material.

This completes the platform coverage; it does not change the layer model, the demo, or the public-repo decision.

## Approval

Approval of this document authorizes implementation of the skill, references, research document, demo, and public GitHub repo as described above.
