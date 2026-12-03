# Accessibility Report

**Standard:** WCAG 2.2 AA.
**Browser:** Chrome 152.0.7977.167 on Linux (X11), DPR 1.5.
**Viewports:** 916 × 818 CSS px for the interaction/screenshot pass; 1440 × 900 and 390 × 844 iframes for the requested desktop/mobile layout checks.
**Date:** 2026-12-03.

This is a demo-level check, not a formal conformance audit. The contrast values are computed against an **approximate** composite of the sampled aurora and the glass tint. Real browsers blur and composite the backdrop in ways a 6×6 sample cannot reproduce exactly. The method is conservative enough to catch the failures we found, but it is not a substitute for pixel-level measurement on a device.

Two checks are reported:

- The in-page `contrastReport()` covers every visible text style in the fake app and the solid control panel: selected and unselected tabs, player title and subtitle, mini-player title and subtitle, hero copy/meta, section heading/time, moment title/meta/tag, sheet title/note/action, menu item, and panel labels.
- Lighthouse covers the whole page, including the solid control panel and its labels. Lighthouse does **not** evaluate text painted over a `<canvas>` or a `backdrop-filter`; those values come from the in-page report.

## Method

`window.__demo.contrastReport()`:

1. Samples the aurora behind each glass surface at a 6×6 grid.
2. Averages the RGB and luminance.
3. Composites the surface's `--tone-tint` at `--sample-alpha` (which already includes the per-surface alpha boost) over the sampled backdrop.
4. Reads the text color, including its alpha, and multiplies it by the effective opacity of the element and its ancestors.
5. Composites that translucent foreground over the background and computes the WCAG contrast ratio.
6. Uses 4.5:1 for body text and 3:1 for large text (≥ 24 px, or ≥ 18.66 px bold).

The report excludes surfaces that are hidden or behind a modal scrim. Text behind a modal scrim is intentionally dimmed and is not part of the active task. When the sheet is open, only the sheet's text in the app is measured; the solid control panel remains visible and is measured too. The nav, player, and cluster are hidden, so the sheet is not sampling another glass surface. When the menu is open, the menu and the visible chrome are measured. When the tab bar is compact, the mini-player title/subtitle replace the hidden tab labels and play-pill text.

The report measures the **resting aurora backdrop**. Content cards can scroll under the glass between samples; the demo's scroll-edge scrim and high tint opacity are the guardrails, but the report does not claim to recompute the composite for every scroll frame. Re-measure on device.

## Results

### Base states

| State | Lowest ratio | Element | Threshold | Result |
| --- | --- | --- | --- | --- |
| Mixed backdrop | 6.23:1 | Panel label | 4.5 | Pass |
| Light backdrop | 5.13:1 | Player subtitle | 4.5 | Pass |
| Dark backdrop | 6.23:1 | Panel label | 4.5 | Pass |
| Compact tab bar (mixed) | 6.23:1 | Panel label | 4.5 | Pass |

### Sheet

| State | Lowest ratio | Element | Threshold | Result |
| --- | --- | --- | --- | --- |
| Half sheet, light backdrop | 5.16:1 | Sheet note | 4.5 | Pass |
| Full sheet, light backdrop | 5.20:1 | Sheet note | 4.5 | Pass |
| Half sheet, mixed backdrop | 6.23:1 | Panel label | 4.5 | Pass |
| Full sheet, mixed backdrop | 6.23:1 | Panel label | 4.5 | Pass |
| Half sheet, dark backdrop | 6.23:1 | Panel label | 4.5 | Pass |
| Full sheet, dark backdrop | 6.23:1 | Panel label | 4.5 | Pass |

The light-backdrop sheet is the hardest app case: the sheet is a large, stable dark surface over a bright scene. The half sheet uses `--alpha-boost: 0.72` and the full sheet uses `0.90`, which makes them near-opaque in the light theme. This is a deliberate trade: the sheet gives up transparency to keep the task legible. The sheet also hides the toolbar, tab bar, player, and cluster while open, so it does not sample another glass surface.

### Menu

| State | Lowest ratio | Element | Threshold | Result |
| --- | --- | --- | --- | --- |
| Menu, light backdrop | 6.23:1 | Panel label | 4.5 | Pass |
| Menu, mixed backdrop | 6.23:1 | Panel label | 4.5 | Pass |
| Menu, dark backdrop | 6.23:1 | Panel label | 4.5 | Pass |

The menu's own text measured above 10:1 in the tested states; the panel label is the lowest visible text.

### Reduced and off states

| State | Result |
| --- | --- |
| Reduce transparency + increase contrast, light backdrop | Pass; lowest 6.23:1 (Panel label) |
| Material off, light backdrop | Pass; lowest 6.23:1 (Panel label) |
| Compact tab bar | Pass; lowest 6.23:1 (Panel label) |

The earlier failure in this area was real: reduced transparency, increased contrast, and Off forced a dark tint while leaving light-tone dark ink in place. The modes now preserve the paired tone/ink and only raise the tint alpha. The measured light-theme toolbar/tab/player text is dark on a light near-opaque surface, not dark-on-dark.

### Lighthouse

Lighthouse on the same Chromium build reports:

| Category | Score |
| --- | --- |
| Accessibility | **1.00** |
| Best Practices | **1.00** |
| SEO | **1.00** |

The first Lighthouse pass found four low-contrast control-panel labels (`MATERIAL`, `BACKDROP`, `BEHAVIOR`, `GLASS BUDGET`) at 3.37:1 and the panel footer at 2.94:1. Their colors were raised to `rgba(240, 244, 252, 0.58)`, which measures ~6.2:1 against the panel background. A meta description was also added. The second pass has no failures. The machine-readable report is [lighthouse.json](lighthouse.json).

This is still an automated desktop audit. It does not replace manual screen-reader testing, keyboard-only testing on a real device, or a mobile performance profile. It also cannot see the canvas/backdrop text; the in-page report covers that.

## Reduced settings

### Reduced motion

- Press scaling is disabled on toolbar, tab bar, player, cluster, icon buttons, Save, tabs, share targets, cluster actions, and menu items.
- Transition duration: `0.00001s` (0.01 ms).
- Touch glow: `display: none`.
- The cluster, sheet, menu, and tab bar still change state, but without elastic or scaling motion.
- The OS `prefers-reduced-motion` preference forces the demo's reduced-motion state; the in-page checkbox cannot override it.

### Reduced transparency

- `backdrop-filter: none` on glass surfaces.
- Lens filters: `0`.
- Glass tint alpha: `0.94` (near opaque), preserving the paired tint/ink.
- The app dimming layer for clear glass is disabled.
- The scroll-edge blur is removed; it becomes a stronger gradient instead.
- Text remains readable; layout does not shift.

### Increased contrast

- Glass border: `2px`.
- Border color: `currentColor`, so it matches the paired ink: dark-on-light in the light theme, light-on-dark in the dark theme.
- Glass tint alpha: `0.94`.
- Focus-visible outlines remain at 2px accent.

## Focus and targets

- Every icon-only button has an `aria-label`.
- Expand/collapse controls expose `aria-expanded`.
- The bottom navigation uses real buttons with `aria-current="page"` on the active item. It does **not** claim a `tablist`/`tab` widget that the demo does not implement.
- The More menu is a group of buttons, not a full ARIA menu widget; it closes on Escape/outside and returns focus to More.
- The sheet is a dialog with `aria-modal="true"` while open; focus moves to Close and returns to the source on close. The sheet's focus trap wraps from the last action to the first.
- The menu focuses its first item and returns focus to More on close.
- Focus timers are cancelled when a transient surface closes, so focus cannot land on a hidden control.
- On mobile, the closed control-panel drawer is `inert` and `aria-hidden`; opening moves focus to the first control, and closing returns focus to the Controls toggle. The toggle hides while the sheet or menu is open.
- Focus is visible on all controls (`outline: 2px solid var(--accent)`).
- Icon buttons are 36–44 px; tabs are 52 px; share targets are 40 px; panel switch rows are at least 24 px tall. This exceeds the 24×24 minimum.

## Performance

A 2.2 s trace while scrolling the content repeatedly:

- Long tasks: **0**.
- Long-task blocking: **0 ms**.
- Max `RunTask`: **14.2 ms**.
- No animated `backdrop-filter`; the lens is rebuilt on resize, not per frame.
- Four lens filters active at rest (toolbar, tab bar, player, cluster); sheet and menu use Tier 1 blur only.
- The tab bar and cluster detach their lens during size transitions and rebuild after the transition, avoiding a stretched stale map.
- The aurora canvas resizes with its container and rebuilds its sampling buffer.

This is a desktop result on a fast machine. It is not a mobile performance guarantee. The skill's guidance to cap lens count and avoid large filtered scrolling surfaces still applies.

## Known limitations

- **Approximate contrast.** The report samples the aurora, not the actual blurred composite or the content cards scrolling underneath. Busy content can change the result between samples. The demo's tint/scroll-edge guardrails reduce the risk; a production release should measure the real composited pixels.
- **Modal scrim exclusion.** Text behind the scrim is intentionally dimmed; the report does not claim it meets normal-text contrast. It is not part of the active task.
- **Lighthouse is automated and desktop-only.** It cannot prove screen-reader behavior, focus order under a real keyboard, or mobile touch target comfort.
- **No real-device testing.** Safari/iOS and low-end Android were not available in this environment.
- **`prefers-reduced-transparency` support is limited.** The demo also provides an in-page control, which is the reliable path.
- **System preference emulation.** The environment's OS preferences were not changed; the demo toggles were used to exercise the same CSS paths.
- **Screenshots.** The captured screenshots are at the browser's 916 × 818 viewport and a 390 × 760 mobile iframe. The 1440 × 900 and 390 × 844 checks are layout/computed-style checks, not separate screenshot files.

## Verdict

All visible text in the tested resting states passes WCAG 2.2 AA using the conservative in-page measurement. The hard cases are light backdrops under a large, stable sheet and light backdrops under small adaptive bars; both are handled by raising tint opacity and pairing tone with ink. The demo does not claim formal conformance, and it does not claim that Lighthouse measures text over the canvas.
