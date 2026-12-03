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
