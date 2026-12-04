# Skill Usability Test

**Date:** 2026-12-03.
**Method:** a fresh general-purpose agent was asked to "apply Liquid Glass to this settings dashboard." It had the skill repo path, read access to the current workspace, and the instruction to read `SKILL.md` and its references; it was told not to write code. The target workspace was the real app described below, not an invented example.
**Target:** a real Android/Compose settings screen with a bottom navigation bar, a scrolling form, and an existing translucent "glass" theme. The project had previously chosen Material Design 3 and listed a full Liquid Glass implementation as a non-goal.

The point of the test was not whether the agent could produce attractive prose. It was whether the skill gave an agent enough judgment to handle a platform the skill did not originally cover. It did not, at first. That is the most useful result in this repo.

## What the agent got right

- **It audited the layers before choosing glass.** It identified the settings form as content and refused to put glass on cards, fields, section headers, or buttons.
- **It found the only legitimate surface:** the app-shell bottom navigation, plus transient menus only if a real backdrop path existed.
- **It rejected Clear.** No media-rich content, no dimming layer, no bold display type above it; all three conditions failed.
- **It specified optics, not just blur:** fill alpha, scrim, ink, rim, border, shadow, selected-pill treatment, and a fallback when blur is unavailable.
- **It specified motion with triggers, durations, easing, and reduced-motion behavior.** It also proposed removing an existing bouncy icon scale that fired on every tab change.
- **It included accessibility:** contrast, selection semantics, 48dp targets, 12sp labels, TalkBack, font scale, and reduced-effects/high-contrast toggles.
- **It ran the glass budget:** one persistent bar, one transient menu at a time, zero content glass, no glass-on-glass.
- **It flagged the product decision.** The project's own spec rejected Liquid Glass; the agent asked for confirmation before reversing it.

## Gaps the test exposed

### 1. No Android/Compose guidance

The skill was web + SwiftUI. Android has no framework-provided Liquid Glass, and Compose's `Modifier.blur()` blurs the element, not the backdrop. The agent had to invent the entire strategy: scrim + tint + rim on all APIs, optional blur on API 31+ or via a library, and an optional custom AGSL lens on API 33+. The first version of the reference wrongly said “no lens”; the app test proved a custom `GraphicsLayer` + `RenderEffect` + `RuntimeShader` path is possible. The reference now distinguishes that approximation from Apple parity.

**Why it matters:** the skill claims to be universal. An Android agent should not have to reverse-engineer the platform's limits from web CSS advice.

### 2. Tier 1 was defined in CSS

The web fallback assumes `backdrop-filter` exists. On Android it does not, so it was unclear whether a scrim + tint + rim was still "Tier 1" or below the skill's floor.

### 3. No reduced-settings mapping

Android has no direct `prefers-reduced-transparency` or `prefers-contrast` equivalent. The agent assumed in-app toggles are mandatory, which the skill only hinted at for web.

### 4. No Compose blur strategy

`Modifier.blur` is not a backdrop blur. The skill says "never `filter: blur` on the glass element" but did not name Haze, `RenderEffect`, or a capture path.

### 5. Policy ambiguities

- Does an infinite ambient background count as "no infinite decorative motion"?
- Is a full-width bar under 15% of the viewport still too expensive because it is the largest blur surface?
- Can a transient menu overlap the nav bar without becoming glass-on-glass?
- What should an agent do when the dashboard example names a filter bar and command palette, but the target is a settings form?
- Which action gets the one tint when a settings view has several important actions?
- When does a high-alpha regular fill stop being glass?

### 6. Values gaps

- No bar-specific optics.
- No numeric definition of "thickness."
- No Android performance budget.
- No palette guidance for multiple themes or Material You.

### 7. Product-decision gap

The target project had a documented decision against full Liquid Glass. The skill did not explicitly say to stop and confirm before reversing a product decision.

## Fixes made

- **Added [`implementation-android.md`](../../references/implementation-android.md).** It covers:
  - Tier A (scrim + tint + rim, all APIs), Tier B (Haze or API 31+ `RenderEffect` capture), and Tier B+ (API 33+ `GraphicsLayer` capture + `RuntimeShader` lens approximation), plus the honest limits.
  - Bar tokens, geometry, motion, 48dp targets, TalkBack semantics, font scale, reduced-effects/high-contrast toggles, and performance.
  - Palette validation and the "remove content glass first" migration.
  - Settings-form guidance: the form is content; use the nav layer only; do not invent dashboard surfaces.
  - Transient-menu overlap: use a solid/elevated menu or dim the nav; do not stack glass.
  - Ambient motion: freeze by default or gate it; contrast must remain stationary.
  - The high-alpha threshold: above roughly 0.70 alpha, call it a standard surface, not glass.
- **Added a reference implementation** at `references/android/LiquidGlass.kt`: a generalized `GraphicsLayer` capture + `RenderEffect` blur + API 33+ AGSL lens with a Tier A fallback. It is not compiled here; the production app's closely related implementation was exercised on the emulator. The alpha-unpremultiply bug in the draft was fixed.
- **Added Android quick rules to `SKILL.md`** and linked the new reference.
- **Added glass-budget rule 9:** count the largest blur surface and visible layers, not just viewport area.
- **Added thickness guidance** to `design-language.md`: scale shadow/lens modestly, keep the rim thin, do not fake refraction.
- **Clarified one-primary-action in forms:** content actions are not glass; if the shell uses a tint, keep it to one.
- **Added transient overlap guidance** to the no-glass-on-glass section.
- **Added the settings-form fallback** to the dashboard guidance: do not invent a filter bar or command palette.
- **Added the ambient-motion anti-pattern** to `motion.md`.
- **Added Workflow Step 0:** if an existing spec, brand system, or prior decision rejects Liquid Glass, stop and confirm; the skill is not permission to reverse a product decision.
- **Added Android sources** to `sources.md` and the README map.

## Android validation after the fix

The companion Compose app was built and exercised on an API 35 emulator:

- The existing bar uses a `GraphicsLayer` capture, `RenderEffect` blur, and an AGSL `RuntimeShader` lens. It rendered correctly; no `LiquidGlass` shader warning appeared in logcat.
- Regular/Clear, Reduce effects, and High contrast all changed the surface without crashing.
- `./gradlew testDebugUnitTest` passed.
- The app's full-page translucent panel and translucent cards are a **theme surface**, not additional functional glass layers. That distinction is now explicit in the Android reference.
- Its "Clear" option is a thin theme variant, not Apple's Clear; it was available on a text-heavy settings screen. The reference now explains the naming and the three Clear conditions.
- Emulator frame stats were poor for both the custom shader and the Tier A fallback: about 91% janky frames and a 50th percentile of 77–85 ms. That is an emulator limitation, not a product verdict. No performance claim is made from it; profile on a real device.

This is the test that corrected the reference's “Android has no lens” claim. Android frameworks still provide no Liquid Glass material or Apple parity; a custom shader can approximate the optics.

## Remaining gaps

- The Android reference now includes a Kotlin reference implementation (`references/android/LiquidGlass.kt`), but it is not compiled in this repo. It was adapted from a tested app pattern; treat it as a reference, not a buildable sample. The SwiftUI appendix has the same limitation.
- No real Android device, TalkBack session, or font-scale pass was run in this environment.
- The Android contrast values are starting points; they must be measured over the actual content, not assumed.
- The skill can now stop when a product decision rejects the material, but it cannot resolve that decision for the team.
- The web demo's in-page contrast report does not include the control panel; Lighthouse covers the panel separately.

## Verdict

The usability test did its job: it found a platform-sized hole and a set of ambiguities that a real agent hit while applying the skill. The Android reference and the clarifications close the largest gaps. The skill is now honest about its ceiling on Android and explicit about when to stop and ask.

It is still a design-language skill, not a cross-platform component library. That is the right scope.
