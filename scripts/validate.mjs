#!/usr/bin/env node
/**
 * Structural validation for the liquid-glass-skill repo.
 * No dependencies. Run with: node scripts/validate.mjs
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];

const REQUIRED_FILES = [
  "README.md",
  "LICENSE",
  "SKILL.md",
  "references/philosophy.md",
  "references/design-language.md",
  "references/motion.md",
  "references/implementation-web.md",
  "references/implementation-apple.md",
  "references/implementation-android.md",
  "references/android/LiquidGlass.kt",
  "references/audit-checklist.md",
  "references/sources.md",
  "demo/index.html",
  "demo/styles.css",
  "demo/app.js",
  "demo/lens.js",
  "demo/README.md",
  "docs/research/liquid-glass-analysis.md",
  "docs/research/accessibility-report.md",
  "docs/research/skill-usability-test.md",
  "docs/research/lighthouse.json",
  "docs/research/screenshots/README.md",
];

function check(name, fn) {
  try {
    fn();
    console.log(`ok - ${name}`);
  } catch (error) {
    failures.push(name);
    console.error(`not ok - ${name}\n    ${error.message}`);
  }
}

function read(relativePath) {
  return readFileSync(resolve(root, relativePath), "utf8");
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function markdownLinks(text) {
  const links = [];
  const pattern = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let match;
  while ((match = pattern.exec(text)) !== null) links.push(match[1]);
  return links;
}

function localLinkTarget(link) {
  if (/^(https?:|mailto:|tel:|#|data:)/i.test(link)) return null;
  if (link.startsWith("<") && link.endsWith(">")) link = link.slice(1, -1);
  link = link.split("#")[0].split("?")[0];
  return link || null;
}

check("required files exist", () => {
  const missing = REQUIRED_FILES.filter((file) => !existsSync(resolve(root, file)));
  assert(missing.length === 0, `missing: ${missing.join(", ")}`);
});

check("SKILL.md frontmatter", () => {
  const text = read("SKILL.md");
  const frontmatter = text.match(/^---\n([\s\S]*?)\n---/);
  assert(frontmatter, "missing frontmatter block");
  assert(/^name:\s*liquid-glass\s*$/m.test(frontmatter[1]), "frontmatter name must be liquid-glass");
  assert(/^description:\s*\S+/m.test(frontmatter[1]), "frontmatter description is empty");
});

check("SKILL.md required headings", () => {
  const text = read("SKILL.md");
  const headings = [
    "## When to use",
    "## The three lenses",
    "## Workflow",
    "## Glass budget",
    "## Verification",
  ];
  const missing = headings.filter((heading) => !text.includes(heading));
  assert(missing.length === 0, `missing headings: ${missing.join(", ")}`);
});

check("relative Markdown links resolve", () => {
  const files = [
    "README.md",
    "SKILL.md",
    "demo/README.md",
    ...REQUIRED_FILES.filter((file) => file.startsWith("references/")),
    "docs/research/liquid-glass-analysis.md",
    "docs/research/accessibility-report.md",
    "docs/research/skill-usability-test.md",
    "docs/research/screenshots/README.md",
  ].filter((file) => existsSync(resolve(root, file)));

  const broken = [];
  for (const file of files) {
    const base = dirname(resolve(root, file));
    for (const link of markdownLinks(read(file))) {
      const target = localLinkTarget(link);
      if (!target) continue;
      if (!existsSync(resolve(base, target))) broken.push(`${file} -> ${link}`);
    }
  }
  assert(broken.length === 0, `broken links:\n    ${broken.join("\n    ")}`);
});

check("no TODO or TBD in SKILL.md or references", () => {
  const files = ["SKILL.md", ...REQUIRED_FILES.filter((file) => file.startsWith("references/"))].filter(
    (file) => existsSync(resolve(root, file)),
  );
  const found = files.filter((file) => /\b(TODO|TBD)\b/.test(read(file)));
  assert(found.length === 0, `found in: ${found.join(", ")}`);
});

check("demo has no external asset references", () => {
  const html = read("demo/index.html");
  assert(!/(?:src|href)=["']https?:/i.test(html), "external src/href found in demo/index.html");
});

check("demo/lens.js exports the lens API", () => {
  const text = read("demo/lens.js");
  for (const name of ["computeDisplacementField", "buildFilterMarkup"]) {
    assert(
      new RegExp(`export\\s+(?:async\\s+)?function\\s+${name}\\b`).test(text) ||
        new RegExp(`export\\s*\\{[^}]*\\b${name}\\b`).test(text),
      `missing export: ${name}`,
    );
  }
});

check("package.json identity", () => {
  const pkg = JSON.parse(read("package.json"));
  assert(pkg.name === "liquid-glass-skill", "package name must be liquid-glass-skill");
  assert(pkg.license === "MIT", "license must be MIT");
});

if (failures.length > 0) {
  console.error(`\n${failures.length} check(s) failed.`);
  process.exit(1);
}

console.log("\nAll structural checks passed.");
