# Accessibility Report

**Standard:** WCAG 2.2 AA.
**Browser:** Chrome 152.0.7977.167 on Linux (X11), DPR 1.5.
**Viewport:** 916 × 818 CSS px (desktop); 390 × 760 iframe for the mobile layout.
**Date:** 2026-12-03.

This is a demo-level check, not a formal conformance audit. The contrast values are computed against an **approximate** composite of the sampled aurora and the glass tint. Real browsers blur and composite the backdrop in ways a 6×6 sample cannot reproduce exactly. The method is conservative enough to catch the failures we found, but it is not a substitute for pixel-level measurement on a device.

Two checks are reported:

- The in-page `contrastReport()` covers the glass surfaces and the content text that scrolls beneath them.
- Lighthouse covers the whole page, including the solid control panel and its labels.

## Method

`window.__demo.contrastReport()`:

1. Samples the aurora behind each glass surface at a 6×6 grid.
2. Averages the RGB and luminance.
3. Composites the surface's `--tone-tint` at `--tone-tint-a` (including `--alpha-boost`) over the sampled backdrop.
4. Computes the WCAG contrast ratio against the computed text color.
5. Uses 4.5:1 for body text and 3:1 for large text (≥ 24 px, or ≥ 18.66 px bold).

The report excludes surfaces that are hidden or behind a modal scrim. Text behind a modal scrim is intentionally dimmed and is not part of the active task; measuring it as normal text would produce a misleading failure. When the sheet is open, only the sheet's text is measured. When the menu is open, the menu and the visible chrome are measured. When the tab bar is compact, the mini-player title replaces the hidden tab label and play-pill title.

## Results

### Base states

| State | Lowest ratio | Element | Threshold | Result |
| --- | --- | --- | --- | --- |
| Mixed backdrop | 6.76:1 | Save button | 4.5 | Pass |
| Light backdrop | 6.76:1 | Save button | 4.5 | Pass |
| Dark backdrop | 6.76:1 | Save button | 4.5 | Pass |
| Compact tab bar (mixed) | 6.62:1 | Toolbar title | 4.5 | Pass |

The persistence of the Save button at 6.76:1 is expected: its background is the solid accent color, not the sampled glass.

### Sheet

| State | Lowest ratio | Element | Threshold | Result |
| --- | --- | --- | --- | --- |
| Half sheet, light backdrop | 5.39:1 | Sheet title / note | 4.5 | Pass |
| Full sheet, light backdrop | 5.52:1 | Sheet title / note | 4.5 | Pass |
| Half sheet, mixed backdrop | 16.16:1 | Sheet title / note | 4.5 | Pass |
| Full sheet, mixed backdrop | 14.94:1 | Sheet title / note | 4.5 | Pass |
| Half sheet, dark backdrop | 16.57:1 | Sheet title / note | 4.5 | Pass |
| Full sheet, dark backdrop | 15.26:1 | Sheet title / note | 4.5 | Pass |

The light-backdrop sheet is the hardest case: the sheet is a large, stable dark surface over a bright scene. The half sheet needed a higher tint boost (`--alpha-boost: 0.44`) and the full sheet needed more (`0.56`) to stay above 4.5:1. This is a deliberate trade: the sheet gives up some transparency to keep the task legible.

### Menu

| State | Lowest ratio | Element | Threshold | Result |
| --- | --- | --- | --- | --- |
| Menu, light backdrop | 6.76:1 | Save button | 4.5 | Pass |
| Menu, mixed backdrop | 6.76:1 | Save button | 4.5 | Pass |
| Menu, dark backdrop | 6.76:1 | Save button | 4.5 | Pass |

The menu itself measured 14.41:1 or higher in the light and mixed cases; the Save button remains the lowest visible text because it is a solid accent surface.

### Lighthouse

Lighthouse on the same Chromium build reports:

| Category | Score |
| --- | --- |
| Accessibility | **1.00** |
| Best Practices | **1.00** |
| SEO | **1.00** |

The first Lighthouse pass found four low-contrast control-panel labels (`MATERIAL`, `BACKDROP`, `BEHAVIOR`, `GLASS BUDGET`) at 3.37:1 and the panel footer at 2.94:1. Their colors were raised to `rgba(240, 244, 252, 0.58)`, which measures ~6.2:1 against the panel background. A meta description was also added. The second pass has no failures.

This is still an automated desktop audit. It does not replace manual screen-reader testing, keyboard-only testing on a real device, or a mobile performance profile.

## Reduced settings

### Reduced motion

- Toolbar transform on press: `none` (press scale disabled).
- Transition duration: `0.00001s` (0.01 ms).
- Touch glow: `display: none`.
- The cluster, sheet, menu, and tab bar still change state, but without elastic or scaling motion.

### Reduced transparency

- `backdrop-filter: none` on glass surfaces.
- Lens filters: `0`.
- Glass tint alpha: `0.94` (near opaque).
- The app dimming layer for clear glass is disabled.
- Text remains readable; layout does not shift.

### Increased contrast

- Glass border: `2px`.
- Border color: near-white (`rgba(248, 250, 255, 0.96)` in the tested state).
- Glass tint alpha: `0.94`.
- Focus-visible outlines remain at 2px accent.

## Focus and targets

- Every icon-only button has an `aria-label`.
- Expand/collapse controls expose `aria-expanded`.
- Tabs use `role="tablist"` / `role="tab"` and `aria-selected`.
- The sheet is a dialog with `aria-modal="true"` while open; focus moves to Close and returns to Share on close.
- The menu focuses its first item and returns focus to More on close.
- On mobile, the closed control-panel drawer is `inert` and `aria-hidden`; opening it removes both. This keeps its controls out of the tab order while it is offscreen.
- Focus is visible on all controls (`outline: 2px solid var(--accent)`).
- Icon buttons are 36–44 px; tabs are 52 px; share targets are 40 px; panel switch rows are at least 24 px tall. This exceeds the 24×24 minimum.

## Performance

A 2.2 s trace while scrolling the content repeatedly:

- Long tasks: **0**.
- Long-task blocking: **0 ms**.
- Max `RunTask`: **14.2 ms**.
- No animated `backdrop-filter`; the lens is rebuilt on resize, not per frame.
- Four lens filters active (toolbar, tab bar, player, cluster); sheet and menu use Tier 1 blur only.

This is a desktop result on a fast machine. It is not a mobile performance guarantee. The skill's guidance to cap lens count and avoid large filtered scrolling surfaces still applies.

## Known limitations

- **Approximate contrast.** The report samples the aurora, not the actual blurred composite. Busy content scrolling under the glass can change the result between samples.
- **Modal scrim exclusion.** Text behind the scrim is intentionally dimmed; the report does not claim it meets normal-text contrast. It is not part of the active task.
- **Lighthouse is automated and desktop-only.** It cannot prove screen-reader behavior, focus order under a real keyboard, or mobile touch target comfort. A production release should add manual screen-reader and device testing.
- **No real-device testing.** Safari/iOS and low-end Android were not available in this environment.
- **`prefers-reduced-transparency` support is limited.** The demo also provides an in-page control, which is the reliable path.
- **System preference emulation.** The environment's OS preferences were not changed; the demo toggles were used to exercise the same CSS paths.

## Verdict

All visible text in the tested states passes WCAG 2.2 AA using the conservative in-page measurement. The hard cases are light backdrops under a large, stable sheet and light backdrops under small adaptive bars; both are handled by raising tint opacity and flipping the small elements' tone. The demo does not claim formal conformance.
