import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(resolve(root, path), "utf8");
const lower = (text) => text.toLowerCase();

test("SKILL.md has the required frontmatter and headings", () => {
  const text = read("SKILL.md");
  assert.match(text, /^---\n[\s\S]*?name:\s*liquid-glass\s*[\s\S]*?\n---/);
  for (const heading of [
    "## When to use",
    "## When not to use",
    "## The three lenses",
    "### Light",
    "### Layer",
    "### Liquid",
    "## Workflow",
    "## Glass budget",
    "## Web quick rules",
    "## Apple quick rules",
    "## Portable application",
    "## Verification",
    "## References",
  ]) {
    assert.ok(text.includes(heading), `missing heading: ${heading}`);
  }
});

test("SKILL.md carries the doctrine vocabulary", () => {
  const text = lower(read("SKILL.md"));
  for (const term of [
    "lensing",
    "specular",
    "regular",
    "clear",
    "never glass on glass",
    "concentric",
    "morph",
    "materialize",
    "reduced motion",
    "wcag 2.2 aa",
    "dashboard",
    "marketing",
    "critique",
    "android",
    "compose",
    "apple-documented",
    "working heuristic",
  ]) {
    assert.ok(text.includes(term), `missing doctrine term: ${term}`);
  }
});

test("SKILL.md reference links resolve under references/", () => {
  const text = read("SKILL.md");
  const references = text.split("## References")[1] ?? "";
  const links = [...references.matchAll(/\]\(([^)\s#]+)/g)].map((match) => match[1]);
  assert.ok(links.length >= 7, `expected at least 7 reference links, found ${links.length}`);
  for (const link of links) {
    assert.ok(link.startsWith("references/"), `reference link must start with references/: ${link}`);
    assert.ok(existsSync(resolve(root, link)), `missing reference file: ${link}`);
  }
});

test("philosophy reference explains the material and its evidence", () => {
  const text = lower(read("references/philosophy.md"));
  for (const term of [
    "aqua",
    "ios 7",
    "iphone x",
    "dynamic island",
    "visionos",
    "meta-material",
    "lensing",
    "optical integrity",
    "content-first",
    "apple-documented",
    "working heuristic",
  ]) {
    assert.ok(text.includes(term), `missing philosophy term: ${term}`);
  }
  assert.ok((text.match(/https:\/\//g) ?? []).length >= 3, "expected at least 3 sources");
});

test("design-language reference covers placement, variants, and portability", () => {
  const text = lower(read("references/design-language.md"));
  for (const term of [
    "functional layer",
    "regular",
    "clear",
    "dimming layer",
    "never glass on glass",
    "concentric",
    "fixed",
    "capsule",
    "scroll edge",
    "soft",
    "hard",
    "tint",
    "primary action",
    "dashboard",
    "marketing",
    "static",
    "critique",
  ]) {
    assert.ok(text.includes(term), `missing design-language term: ${term}`);
  }
  assert.match(read("references/design-language.md"), /\|\s*Principle\s*\|\s*Web\s*\|\s*SwiftUI\s*\|\s*Design tool\s*\|/i);
});

test("motion reference defines the material grammar and timing", () => {
  const text = lower(read("references/motion.md"));
  for (const term of [
    "flex",
    "gel",
    "merge",
    "morph",
    "materialize",
    "pop",
    "recede",
    "interruptible",
    "reduced motion",
    "cubic-bezier",
  ]) {
    assert.ok(text.includes(term), `missing motion term: ${term}`);
  }
  const ranges = text.match(/\d{3}\s*[–-]\s*\d{3}\s*ms/g) ?? [];
  assert.ok(ranges.length >= 3, `expected at least 3 duration ranges, found ${ranges.length}`);
});

test("audit checklist is a pass/fail review with WCAG numbers", () => {
  const text = lower(read("references/audit-checklist.md"));
  for (const term of [
    "4.5:1",
    "3:1",
    "24",
    "focus",
    "glass budget",
    "reduce transparency",
    "reduce motion",
    "fallback",
    "performance",
    "layer clarity",
    "optical behavior",
    "restraint",
    "legibility",
    "motion behavior",
    "geometry",
    "accessibility",
  ]) {
    assert.ok(text.includes(term), `missing audit term: ${term}`);
  }
  assert.match(text, /0\s*[–-]\s*2/, "expected a 0–2 scoring rubric");
});

test("research analysis carries version, evidence, and sources", () => {
  const text = read("docs/research/liquid-glass-analysis.md");
  for (const term of [
    "December 2026",
    "WWDC25",
    "2027",
    "Apple-documented",
    "working heuristic",
    "not affiliated with Apple",
    "## Philosophy",
    "## Design anatomy",
    "## Motion grammar",
    "## Limits",
    "## Sources",
  ]) {
    assert.ok(text.includes(term), `missing research term: ${term}`);
  }
  assert.ok((text.match(/https:\/\//g) ?? []).length >= 10, "expected at least 10 sources");
  const tableRows = text
    .split("\n")
    .filter((line) => line.startsWith("|") && /(Apple-documented|working heuristic)/.test(line));
  assert.ok(tableRows.length >= 8, `expected at least 8 evidence rows, found ${tableRows.length}`);
  assert.match(text, /\|\s*Claim\s*\|\s*Status\s*\|\s*Source\s*\|\s*Note\s*\|/i);
});

test("web implementation reference is concrete and degrades gracefully", () => {
  const text = lower(read("references/implementation-web.md"));
  for (const term of [
    "backdrop-filter",
    "fedisplacementmap",
    "feimage",
    "url(#",
    "prefers-reduced-transparency",
    "prefers-contrast",
    "prefers-reduced-motion",
    "@supports",
    "tier 1",
    "tier 2",
    "performance",
  ]) {
    assert.ok(text.includes(term), `missing web implementation term: ${term}`);
  }
});

test("Apple implementation reference maps the current APIs and caveats", () => {
  const text = lower(read("references/implementation-apple.md"));
  for (const term of [
    "glasseffect",
    "glasseffectcontainer",
    "glasseffectid",
    "glasseffecttransition",
    "concentricrectangle",
    "scrolledgeeffectstyle",
    "backgroundextensioneffect",
    "not compiled",
    "ios 26",
    "december 2026",
  ]) {
    assert.ok(text.includes(term), `missing Apple implementation term: ${term}`);
  }
});

test("Android implementation reference closes the platform gap", () => {
  const text = lower(read("references/implementation-android.md"));
  for (const term of [
    "android",
    "compose",
    "modifier.blur",
    "haze",
    "rendereffect",
    "backdrop",
    "scrim",
    "rim",
    "48dp",
    "talkback",
    "animator",
    "reduce effects",
    "tier a",
    "tier b",
    "tier b+",
    "runtimeshader",
    "graphicslayer",
    "approximation",
    "parity",
    "working heuristic",
    "no direct",
  ]) {
    assert.ok(text.includes(term), `missing Android term: ${term}`);
  }
  assert.ok((text.match(/https:\/\//g) ?? []).length >= 4, "expected at least 4 Android sources");
});

test("sources reference is broad enough to support the skill", () => {
  const text = read("references/sources.md");
  const urls = text.match(/https:\/\/[^\s)]+/g) ?? [];
  assert.ok(urls.length >= 12, `expected at least 12 sources, found ${urls.length}`);
  for (const needle of [
    "human-interface-guidelines",
    "technologyoverviews/liquid-glass",
    "wwdc2025/219",
    "wwdc2025/356",
    "wwdc2025/323",
    "applying-liquid-glass-to-custom-views",
    "developer.mozilla.org",
    "2026-12-03",
  ]) {
    assert.ok(text.includes(needle), `missing source marker: ${needle}`);
  }
});
