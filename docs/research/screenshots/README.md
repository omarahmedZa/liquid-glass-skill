# Demo Screenshots

Screenshots of the static demo in the repository. Run it locally with:

```bash
python3 -m http.server 4173
# open http://localhost:4173/demo/
```

The desktop captures are from a Chromium viewport of 916 × 818 (the app frame is 400 × 820). The mobile captures use a 390 × 760 iframe. Layout was also checked at 1440 × 900 and 390 × 844.

## Default — mixed backdrop

The toolbar, tab bar, player, and cluster are one functional layer over the aurora. Content cards stay solid.

![Default mixed backdrop](desktop-final.jpeg)

## Light backdrop — adaptive tone

Small elements flip to a light tone with dark ink; the sheet stays stable and raises its tint instead.

![Light backdrop](desktop-light.jpeg)

## Compact tab bar — inline player

Scrolling down shrinks the tab bar and moves the player inside the same glass surface. There is no second glass pane.

![Compact tab bar with inline player](desktop-compact.jpeg)

## Menu — pop from source

The menu grows from the More button's position.

![More menu](desktop-menu.jpeg)

## Action cluster — merge and morph

The sparkle expands one glass surface into three actions, then re-absorbs them.

![Expanded action cluster](desktop-cluster.jpeg)

## Sheet — half height

The sheet anchors to the source's horizontal position, hides the toolbar/tab bar/player/cluster, and focuses its close control.

![Half sheet](desktop-sheet.jpeg)

## Sheet — full height

The full sheet becomes more opaque and anchors to the bottom edge.

![Full sheet](desktop-sheet-full.jpeg)

## Mobile — default

The device fills the viewport; the control panel becomes a drawer.

![Mobile default](mobile-final.jpeg)

## Mobile — controls drawer

Opening the drawer moves focus into it; closing returns focus to the Controls toggle.

![Mobile controls drawer](mobile-panel.jpeg)

## What the screenshots do not prove

- The SVG lens is a Chromium enhancement. Safari and Firefox keep the blur + rim fallback.
- The contrast report samples the resting aurora, not every scrolling card pixel. The accessibility report documents that limitation.
- Motion, focus order, and reduced settings were verified in the browser, but these are still images.
