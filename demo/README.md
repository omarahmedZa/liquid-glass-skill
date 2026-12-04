# Liquid Glass Lab

A static reference implementation of the `liquid-glass` skill. It is a fake ambient-photo app, "Lumen," wrapped in a control panel that lets you inspect the material instead of just looking at it.

## Run

From the repository root:

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173/demo/`.

No build step, no dependencies, no external assets. The demo uses ES modules, so it needs a static server rather than `file://`.

## The controls

| Control | What it does |
| --- | --- |
| **Material: Regular** | The default glass: blur, saturation, tint, rim, shadow, adaptive tone. |
| **Material: Clear** | Lowers tint and blur and enables a top/bottom dimming layer for media. |
| **Material: Off** | Removes the material entirely; surfaces become solid. |
| **Refraction lens** | Attaches or removes the SVG displacement lens. Off leaves the CSS fallback intact. |
| **Backdrop: Mixed / Light / Dark** | Redraws the aurora and exercises tone flipping and tint adaptation. |
| **Reduce transparency** | Makes glass near-opaque and removes the lens and blur. |
| **Increase contrast** | Solid ink and a stronger border. |
| **Reduce motion** | Removes elastic overshoot, press scaling, and the touch glow. |
| **Annotate the material** | Adds teaching labels for lensing/rim, functional layer, merge/recede, pop-from-source, and adaptive tone. |

The panel is deliberately **not glass**. It sits outside the fake app so the lab never creates glass-on-glass.

## What to look for

- **Lensing + rim.** The toolbar and tab bar bend the backdrop near their edges and catch a bright rim. The effect is strongest over the bright part of the aurora.
- **Adaptive tone.** Scroll or switch the backdrop. Small elements flip between light and dark ink. The sheet is a large, stable surface: it raises its tint instead of flipping.
- **Scroll edge.** Scroll the content. A soft blur/fade appears under the toolbar, then disappears at the top.
- **Tab minimize + inline player.** Scroll down. The tab bar shrinks and the player becomes an inline mini-player inside the same glass surface. Scroll up and it expands. No second glass pane is stacked on the tab bar.
- **Merge / morph.** Press the sparkle. The action cluster expands from one circular surface into a pill; the actions crossfade and the sparkle rotates. Press again and it re-absorbs.
- **Pop from source.** Press More. The menu's transform origin is the More button. Press Share; the sheet anchors to the source's horizontal position, focuses Close, and hides the toolbar/tab bar/player/cluster so it never samples another glass surface.
- **Press feedback.** Press any glass surface. It flexes, brightens, and shows a touch glow. The glow is disabled under reduced motion.
- **Fallback.** Turn the refraction lens off. The interface remains legible with blur, tint, rim, and shadow.
- **Accessibility.** Turn on Reduce transparency, Increase contrast, and Reduce motion. The material becomes frostier/opaque, the border strengthens, and the motion settles.

## Screenshots

| Default | Compact + inline player |
| --- | --- |
| ![Default](../docs/research/screenshots/desktop-final.jpeg) | ![Compact](../docs/research/screenshots/desktop-compact.jpeg) |

| Half sheet | Mobile controls |
| --- | --- |
| ![Half sheet](../docs/research/screenshots/desktop-sheet.jpeg) | ![Mobile controls](../docs/research/screenshots/mobile-panel.jpeg) |

[Full gallery with captions](../docs/research/screenshots/README.md).

## Browser support

- **Chromium:** Tier 1 CSS glass plus the Tier 2 SVG displacement lens.
- **Safari / Firefox:** Tier 1 CSS glass only. The demo intentionally does not attach the lens there because those engines do not render SVG filters inside `backdrop-filter`.
- **Reduced settings:** the CSS media queries are implemented, and the in-page toggles mirror them because `prefers-reduced-transparency` support is limited.

## Measured contrast

`window.__demo.contrastReport()` returns the per-element ratios. The lowest visible ratio in the tested resting states is **5.13:1** (the player subtitle on a light backdrop), above the 4.5:1 body-text threshold. The sheet, compact mini-player, menu, reduced settings, and Off state also pass. Lighthouse on the same build reports **1.00 accessibility**, **1.00 best practices**, and **1.00 SEO**, though Lighthouse cannot see text over the canvas/backdrop-filter; the in-page report covers that. See [`../docs/research/accessibility-report.md`](../docs/research/accessibility-report.md) for the table, method, and limitations.

## How it is built

- `index.html` — the lab shell, fake app, and control panel.
- `styles.css` — tokens, layout, glass surfaces, tone variants, material modes, responsive drawer, reduced settings.
- `app.js` — aurora rendering, adaptive sampling, interactions, contrast report, and the `window.__demo` test API.
- `lens.js` — pure SDF/displacement-field helpers plus the browser `attachLens` controller. Unit-tested with `node --test`.

The demo caps the lens at four surfaces (toolbar, tab bar, player, cluster). The sheet and menu use Tier 1 blur only, because a large lens is both expensive and visually unnecessary. The tab bar and cluster detach their lens during size transitions and rebuild it afterward, so the displacement map is never stretched across an animation.

## Limitations

- The lens is an approximation of Apple's real-time renderer, not a clone.
- Adaptive tone samples the aurora at low resolution; scrolling content can change the real composite between samples.
- The contrast report is conservative but approximate. It is not a formal WCAG audit.
- The demo is desktop-first in its lab layout; the mobile layout is responsive but the control panel becomes a drawer rather than a side panel.

## Test API

Open the console and use:

```js
window.__demo.getState()
window.__demo.setMaterial("regular" | "clear" | "off")
window.__demo.setRefraction(true | false)
window.__demo.setBackdrop("mixed" | "light" | "dark")
window.__demo.openSheet()
window.__demo.closeSheet()
window.__demo.toggleSheetSize()
window.__demo.openMenu()
window.__demo.closeMenu()
window.__demo.toggleCluster()
window.__demo.contrastReport()
```

The test API is intentionally small; the UI is the primary surface.
