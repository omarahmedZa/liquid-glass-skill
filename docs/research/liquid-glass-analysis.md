# Liquid Glass: A Working Analysis

**Version note:** current as of **December 2026**. The WWDC25 sessions introduced Liquid Glass; the 2027 OS releases (iOS 27-era) refined it (including a user tint slider, inactive-window dimming, resizable iPhone windows, and toolbar overflow behavior). WWDC25 remains the clearest explanation of the principles, but it is not the last word on the material. Verify API details against the current SDK.

This is an independent educational analysis. It is **not affiliated with Apple**. "Liquid Glass" is Apple's term, used descriptively. Claims marked **Apple-documented** come from Apple's documentation or sessions; claims marked as a **working heuristic** are synthesis from those sources.

## Origins

Liquid Glass is the latest step in a long line of Apple interface materials:

- **Aqua** (Mac OS X) established translucency, gel-like controls, and a sense of physical depth.
- **iOS 7** brought real-time blur and layered translucency into mainstream mobile UI.
- **iPhone X** made gesture-driven, interruptible motion the baseline.
- **Dynamic Island** proved that a single floating shape could morph between states while staying anchored to its source.
- **visionOS** treated glass as a spatial material that adapts to light and surroundings.
- **Liquid Glass** combines those lessons into a digital meta-material that bends light in real time and moves like a lightweight liquid.

The lineage explains why the material is more than a blur. Each step added a property: translucency, real-time blur, fluid motion, morphing, spatial adaptation. Liquid Glass integrates them.

## Philosophy

### A meta-material, not a texture

Apple describes Liquid Glass as "a new digital meta-material that dynamically bends and shapes light" rather than an attempt to recreate a physical material. The distinction matters: a texture is painted on a surface; a meta-material changes how the surface interacts with light and motion.

The material has three inseparable properties:

1. **Optical:** it lenses the backdrop at the rim, catches specular light, casts an adaptive shadow, and tints like colored glass.
2. **Layered:** it forms a functional layer above content, not a finish on content.
3. **Fluid:** it flexes, merges, morphs, and materializes as a liquid-like material.

### Content-first hierarchy

The material exists to let content remain the subject. Apple's HIG is direct: "Don't use Liquid Glass in the content layer." It forms a distinct functional layer for controls and navigation, floating above content.

This is the philosophical test for any glass surface: does it clarify the hierarchy? If the interface would be clearer without it, the glass is decoration.

### Optical integrity

Apple describes elements materializing "by gradually modulating the light bending and lensing" instead of fading. The material's appearance and disappearance are optical events, not opacity events. A flat rectangle that fades in is not the same material.

This is why the skill insists on a real rim, a real shadow, and a real lens response. If the platform cannot render them, degrade honestly to a simpler material and say so.

### Honesty and craft

Glassmorphism is the dishonest version: a translucent fill, a white border, a blur, and a drop shadow, with no lensing or adaptation. It looks like glass in a screenshot and fails on a real backdrop.

Craft is the difference. The rim is one or two pixels. The shadow adapts. The tint follows the backdrop. The motion settles. Those details are the material.

### The broader Apple principles

Apple's "Principles of great design" (WWDC26 250) frames design as intention: purpose, agency, responsibility, familiarity, flexibility, simplicity, craft, and delight. Liquid Glass serves them:

- **Purpose:** the material is reserved for the functional layer; most of the screen stays content.
- **Agency:** controls float where the action is; sheets and menus originate from their source; motion stays interruptible.
- **Responsibility:** legibility and accessibility settings are not optional.
- **Familiarity:** shared control anatomy, standard symbols, concentric geometry, predictable placement.
- **Flexibility:** regular/clear variants, light/dark adaptation, reduced transparency, increased contrast, reduced motion.
- **Simplicity:** hierarchy comes from layout and grouping, not extra borders.
- **Craft:** the optics and timing are the product.
- **Delight:** the material responds to touch with light and flex; the delight is precision, not confetti.

The mapping is our synthesis; the principles are Apple's.

## Design anatomy

### The functional layer

Liquid Glass belongs to navigation and controls that float above content: tab bars, toolbars, sidebars, inspectors, search fields, menus, popovers, sheets, players, and control clusters. It does not belong to content cards, tables, lists, forms, images, or charts.

### Regular and clear

There are two variants:

- **Regular** blurs, adjusts luminosity, and adapts to the backdrop for legibility. It works at any size over any content. Most system components use it.
- **Clear** is highly translucent and preserves media. It has no adaptive legibility of its own; it needs a dimming layer and only works over media-rich content with bold, bright content above.

Apple's three conditions for clear: the element is over media-rich content, the content layer is not harmed by dimming, and the content above is bold and bright. Never mix variants in one view.

### Tint

Liquid Glass has no inherent color; it takes color from the content behind it. A tint behaves like colored glass: the chosen color generates a range of tones mapped to the brightness behind the element, so the hue shifts without deviating too far from the intended color.

Tint is for emphasis: one primary action, or a meaningful status. Tinting every control removes the emphasis.

### Shapes and concentricity

Apple uses three shape types:

- **Fixed:** constant corner radius, for dense desktop controls.
- **Capsule:** radius equal to half the height, for touch-first controls.
- **Concentric:** inner radius calculated by subtracting padding from the parent radius.

Concentricity aligns radii, margins, and centers so shapes nest. It is a relationship, not a formula. The hardware's bezel is the reference; the software echoes it.

### Grouping and navigation

Group actions by function and frequency. Related actions share a glass surface; unrelated actions get separation. A primary action stays separate and may be tinted. Tab bars float and can minimize on scroll; search has its own tab or platform-appropriate placement; sidebars float above content and can use a background extension effect.

### Scroll edge

The scroll edge effect separates floating UI from scrolling content. It is not a decorative gradient. Soft is the default fade/blur; hard is a stronger boundary for macOS, pinned headers, or text-heavy controls. Use one per view, only where there is an overlap.

### Sheets, menus, and icons

Half sheets are inset and become more opaque at full height. Menus and action sheets originate from their source control. Icons are monochrome by default; color communicates meaning. Section headers use title-style capitalization.

## Motion grammar

Motion is material behavior, not decoration. The verbs:

- **Flex:** on press, the material compresses, brightens, and glows from the contact point.
- **Gel:** on release, it settles with a subtle elastic return.
- **Merge/split:** nearby glass shapes blend within a spacing threshold and separate when they move apart.
- **Morph:** controls shape-shift on a single floating plane between states.
- **Materialize:** elements appear by ramping lensing and light, not by fading a flat rectangle.
- **Pop from source:** menus, sheets, and action sheets expand from the control that triggered them.
- **Recede:** when focus moves deeper, glass becomes more opaque and grows slightly; when focus returns, it recedes.
- **Scroll:** tab bars minimize, toolbars stay legible through the scroll edge effect, and content remains the star.

Motion must be interruptible, brief, and optional. Reduced motion removes elastic overshoot and press scaling but preserves state changes.

## Evidence table

| Claim | Status | Source | Note |
| --- | --- | --- | --- |
| Liquid Glass is a digital meta-material that bends and shapes light. | Apple-documented | WWDC25 219 | "Liquid Glass is a new digital meta-material that dynamically bends and shapes light." |
| The material behaves like a lightweight liquid. | Apple-documented | WWDC25 219 | "It behaves and moves organically in a manner that feels more like a lightweight liquid." |
| Lensing is the primary way the material defines itself. | Apple-documented | WWDC25 219 | "The primary way Liquid Glass visually defines itself is through something called Lensing." |
| Elements materialize by modulating lensing, not by fading. | Apple-documented | WWDC25 219 | "Instead of fading, Liquid Glass objects materialize in and out by gradually modulating the light bending and lensing." |
| Shadows adapt to the content behind them. | Apple-documented | WWDC25 219 | "It increases the opacity of its shadow when it is over text. Conversely, it lowers the opacity of its shadow when it is over a solid light background." |
| Tint maps to the brightness of the content behind it. | Apple-documented | WWDC25 219 | "Selecting a color generates a range of tones that are mapped to content brightness underneath the tinted element." |
| Small elements flip light/dark; large elements do not. | Apple-documented | WWDC25 219 | "Small elements like navbars and tabbars... flip from light to dark... Bigger elements... don't flip." |
| Larger glass reads thicker. | Apple-documented | WWDC25 219 | "It casts deeper, richer shadows, has more pronounced lensing and refraction effects, and a softer scattering of light." |
| Never stack glass on glass. | Apple-documented | WWDC25 219 | "Always avoid glass on glass." |
| Clear needs media, dimming, and bold content above. | Apple-documented | WWDC25 219 / HIG Materials | "Clear should only be used when these 3 conditions are met." |
| Glass belongs in the functional layer, not the content layer. | Apple-documented | HIG Materials | "Don't use Liquid Glass in the content layer." |
| Menus pop open from their source control. | Apple-documented | WWDC25 219 | "When showing a menu, the bubble simply pops open to reveal the content contained within." |
| Action sheets spring from their source action. | Apple-documented | WWDC25 356 | "Now, it springs from the action itself, which serves as the source for the action sheet." |
| Touch produces a glow that spreads through the material. | Apple-documented | WWDC25 219 | "Starting right under your fingertips, the glow spreads throughout the element and onto any Liquid Glass elements nearby." |
| Reduced Transparency, Increased Contrast, and Reduced Motion modify the material. | Apple-documented | WWDC25 219 / HIG Accessibility | "Reduced Transparency makes Liquid Glass frostier... Increased contrast makes elements predominantly black or white... Reduced Motion decreases the intensity of some effects and disables any elastic properties." |
| Use glass sparingly and avoid overusing custom effects. | Apple-documented | Apple — Adopting Liquid Glass | "Avoid overusing Liquid Glass effects... Limit these effects to the most important functional elements." |
| One navigation layer, at most two glass surfaces, < ~15% viewport. | Working heuristic | Synthesis | A guardrail for agents, not an Apple rule. |
| Web defaults: 2–8 px blur, 20–32 px bevel, 12–24 px displacement, ≤ 4 lenses. | Working heuristic | Synthesis / demo | Starting values for the web approximation; tune against the actual backdrop. |
| Reduced-motion timings and easing curves are defaults, not Apple values. | Working heuristic | Synthesis | The verbs are documented; the millisecond ranges are ours. |

## What transfers, what does not

**Transfers well:**

- The layer model: content vs. functional layer.
- Restraint: glass is sparse, never on content, never on glass.
- Regular vs. clear, and the three clear conditions.
- Tint discipline.
- Concentric geometry.
- The motion verbs and their meaning.
- The accessibility settings and the need for a fallback.
- The audit questions: does it clarify hierarchy, is it legible, can it be reduced?

**Transfers approximately:**

- Lensing: SVG displacement is a convincing approximation on Chromium, but it is not Apple's real-time renderer.
- Specular rim: CSS inset shadows and gradients approximate the light.
- Adaptive tone: sampling the backdrop can choose ink and tint, but it is not the system's per-layer adaptation.
- Merge/morph: CSS/JS can animate a shared shape, but it cannot truly merge two independently sampled glass surfaces.

**Does not transfer:**

- Apple's real-time rendering pipeline and exact material parameters.
- Device motion and ambient light responses.
- System framework behaviors: automatic adaptation, scroll edge effects, background extension, control morphing, haptics.
- The guarantee that glass can sample another glass surface; on the web, flatten instead.
- Native performance characteristics; a web lens is heavier than the system material.

**Android/Compose is its own translation.** Compose has no system Liquid Glass and `Modifier.blur` does not blur the backdrop. The honest path is a scrim + tint + rim fallback, a backdrop-sampling library/API 31+ capture for real blur, or an API 33+ `GraphicsLayer` + `RuntimeShader` custom lens approximation. That last path is real custom refraction, but it is not Apple's renderer or parity. See [implementation-android.md](../../references/implementation-android.md).

## Limits and critiques

**Legibility.** Transparency is a bet on the backdrop. A bright, detailed, or high-contrast image can defeat a tint that looked fine in the mockup. Adaptive tint and local dimming help, but they are not a substitute for measuring contrast over the busiest region.

**Performance.** Real-time lensing is expensive. Every lens is a backdrop sample plus a displacement pass. Large surfaces, many surfaces, and scrolling all compound the cost. Cap the lens count, cap the map size, and never animate the filter.

**Accessibility.** Transparency and motion can cause discomfort or make text unreadable. Reduced Transparency, Increased Contrast, and Reduced Motion are requirements, not niceties. `prefers-reduced-transparency` has limited browser support, so the web needs an in-page control too.

**Glass-everywhere misuse.** The most common failure is treating Liquid Glass as a theme: glass cards, glass tables, glass-on-glass, rainbow tints. It destroys hierarchy and makes the interface harder to read. The material is a functional layer, not a finish.

**Web fidelity gap.** Safari and Firefox do not render SVG backdrop filters. The fallback must be good enough to ship. Chromium-only refraction is an enhancement, not the product.

**Version churn.** Apple refined the material in the 2027 OS releases (iOS 27-era). APIs and appearance can change. The principles are stable; the implementation details are not. Date the work and verify the SDK.

## Sources

All links accessed **2026-12-03**.

### Apple documentation

- [Liquid Glass overview](https://developer.apple.com/documentation/technologyoverviews/liquid-glass)
- [Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass)
- [HIG — Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- [HIG — Color](https://developer.apple.com/design/human-interface-guidelines/color)
- [HIG — Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- [HIG — App icons](https://developer.apple.com/design/human-interface-guidelines/app-icons)
- [HIG — Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- [Applying Liquid Glass to custom views](https://developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views)

### WWDC sessions

- [WWDC25 219 — Meet Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/)
- [WWDC25 356 — Get to know the new design system](https://developer.apple.com/videos/play/wwdc2025/356/)
- [WWDC25 323 — Build a SwiftUI app with the new design](https://developer.apple.com/videos/play/wwdc2025/323/)
- [WWDC25 310 — Build an AppKit app with the new design](https://developer.apple.com/videos/play/wwdc2025/310/)
- [WWDC25 284 — Build a UIKit app with the new design](https://developer.apple.com/videos/play/wwdc2025/284/)
- [WWDC26 250 — Principles of great design](https://developer.apple.com/videos/play/wwdc2026/250/)
- [WWDC26 269 — What's new in SwiftUI](https://developer.apple.com/videos/play/wwdc2026/269/)

### Web platform and standards

- [MDN — `backdrop-filter`](https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter)
- [MDN — `prefers-reduced-transparency`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-transparency)
- [W3C — Filter Effects](https://drafts.fxtf.org/filter-effects-1/)
- [WCAG 2.2 — Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- [WCAG 2.2 — Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

### Independent implementations (prior art)

- [Hyalite](https://github.com/VII-Cae/hyalite--liquid-glass) — SDF lens maps and Chromium caveats.
- [Glasswork](https://github.com/kubai087/glasswork) — tunable CSS glass and adaptive tint.
- [nikdelvin/liquid-glass](https://github.com/nikdelvin/liquid-glass) — CSS/SVG recreation and Safari fallback.
