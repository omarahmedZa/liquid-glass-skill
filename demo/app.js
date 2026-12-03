import { attachLens, supportsLens } from "./lens.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const round = (value, places = 2) => Number(value.toFixed(places));

const app = $(".app");
const aurora = $("#aurora");
const auroraCtx = aurora?.getContext("2d");
const sampleCanvas = document.createElement("canvas");
const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });

const toolbar = $("#toolbar");
const tabbar = $("#tabbar");
const playPill = $("#playPill");
const cluster = $("#cluster");
const clusterToggle = $("#clusterToggle");
const sheet = $("#sheet");
const sheetScrim = $("#sheetScrim");
const sheetClose = $("#sheetClose");
const sheetExpand = $("#sheetExpand");
const menu = $("#menu");
const moreButton = $("#moreButton");
const shareButton = $("#shareButton");
const appScroll = $("#appScroll");
const scrollEdge = $("#scrollEdge");
const panel = $("#panel");
const panelToggle = $("#panelToggle");
const contrastReportEl = $("#contrastReport");

const state = {
  material: "regular",
  backdrop: "mixed",
  refraction: true,
  transparency: false,
  contrast: false,
  motion: false,
  annotate: false,
  sheetOpen: false,
  sheetFull: false,
  menuOpen: false,
  clusterOpen: false,
  tabCompact: false,
};

let lastTop = 0;
let scrollRaf = 0;
let lastFrame = 0;
let lastSample = 0;
let staticDrawn = false;
let lensControllers = new Map();
const lensSuspendTimers = new Map();
let lastFocus = null;
let annotations = null;
let clusterFocusTimer = 0;
let sheetFocusTimer = 0;
let menuFocusTimer = 0;

const mobileQuery = window.matchMedia?.("(max-width: 900px)");

/* --------------------------------------------------------------------------
   Aurora
   -------------------------------------------------------------------------- */

function seeded(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function blob(ctx, x, y, radius, stops) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawAurora(width, height, palette, time) {
  if (!auroraCtx || width <= 1 || height <= 1) return;
  const ctx = auroraCtx;
  const phase = time * 0.00016;
  const driftX = Math.sin(phase) * width * 0.025;
  const driftY = Math.cos(phase * 0.8) * height * 0.018;

  ctx.clearRect(0, 0, width, height);

  const base = ctx.createLinearGradient(0, 0, width, height);
  if (palette === "light") {
    base.addColorStop(0, "#e6f0f5");
    base.addColorStop(0.45, "#b9cfe0");
    base.addColorStop(1, "#7f95b4");
  } else if (palette === "dark") {
    base.addColorStop(0, "#050810");
    base.addColorStop(0.55, "#0e1224");
    base.addColorStop(1, "#04060b");
  } else {
    base.addColorStop(0, "#0b1220");
    base.addColorStop(0.55, "#12162b");
    base.addColorStop(1, "#070910");
  }
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  if (palette === "light") {
    blob(ctx, width * 0.16 + driftX, height * 0.1 + driftY, width * 0.84, [
      [0, "rgba(255, 250, 236, 0.98)"],
      [0.28, "rgba(255, 231, 202, 0.66)"],
      [0.6, "rgba(255, 200, 174, 0.24)"],
      [1, "rgba(255, 200, 174, 0)"],
    ]);
    blob(ctx, width * 0.84 - driftX, height * 0.76, width * 0.7, [
      [0, "rgba(70, 106, 158, 0.46)"],
      [0.55, "rgba(70, 106, 158, 0.16)"],
      [1, "rgba(70, 106, 158, 0)"],
    ]);
  } else {
    blob(ctx, width * 0.12 + driftX, height * 0.12 + driftY, width * 0.78, [
      [0, "rgba(214, 249, 255, 0.96)"],
      [0.18, "rgba(150, 224, 255, 0.64)"],
      [0.46, "rgba(80, 150, 230, 0.24)"],
      [1, "rgba(80, 150, 230, 0)"],
    ]);
    blob(ctx, width * 0.7 - driftX, height * 0.05, width * 0.62, [
      [0, "rgba(255, 206, 176, 0.58)"],
      [0.42, "rgba(255, 146, 120, 0.2)"],
      [1, "rgba(255, 146, 120, 0)"],
    ]);
    blob(ctx, width * 0.9 - driftX, height * 0.74 + driftY, width * 0.8, [
      [0, "rgba(104, 58, 196, 0.7)"],
      [0.46, "rgba(68, 38, 140, 0.3)"],
      [1, "rgba(68, 38, 140, 0)"],
    ]);
    blob(ctx, width * 0.05 + driftX, height * 0.88, width * 0.62, [
      [0, "rgba(18, 126, 132, 0.44)"],
      [0.55, "rgba(18, 126, 132, 0.14)"],
      [1, "rgba(18, 126, 132, 0)"],
    ]);
  }

  const ribbon = ctx.createLinearGradient(0, height * 0.18, width, height * 0.36);
  ribbon.addColorStop(0, "rgba(255, 255, 255, 0)");
  ribbon.addColorStop(
    0.36,
    palette === "light" ? "rgba(255,255,255,0.24)" : "rgba(170, 240, 255, 0.16)",
  );
  ribbon.addColorStop(
    0.55,
    palette === "light" ? "rgba(255,255,255,0.1)" : "rgba(120, 180, 255, 0.08)",
  );
  ribbon.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = ribbon;
  ctx.fillRect(0, height * 0.12, width, height * 0.3);

  const random = seeded(42);
  for (let i = 0; i < 110; i++) {
    const x = random() * width;
    const y = random() * height;
    const alpha = 0.12 + random() * 0.5;
    const radius = random() > 0.92 ? 1.4 : 0.7;
    ctx.fillStyle = `rgba(235, 248, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  const vignette = ctx.createRadialGradient(
    width * 0.5,
    height * 0.42,
    width * 0.2,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.82,
  );
  vignette.addColorStop(0, "rgba(3, 5, 10, 0)");
  vignette.addColorStop(0.62, "rgba(3, 5, 10, 0.08)");
  vignette.addColorStop(1, "rgba(3, 5, 10, 0.52)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

function resizeAurora() {
  if (!aurora) return;
  const rect = aurora.getBoundingClientRect();
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  aurora.width = Math.max(1, Math.round(width * dpr));
  aurora.height = Math.max(1, Math.round(height * dpr));
  if (auroraCtx) {
    auroraCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawAurora(width, height, state.backdrop, 0);
  }
  sampleCanvas.width = 96;
  sampleCanvas.height = Math.max(2, Math.round((96 * height) / Math.max(1, width)));
  staticDrawn = true;
  sampleBackdrop();
}

let auroraResizeTimer = 0;
function scheduleAuroraResize() {
  clearTimeout(auroraResizeTimer);
  auroraResizeTimer = window.setTimeout(resizeAurora, 140);
}

let auroraObserver = null;
if (aurora && typeof ResizeObserver !== "undefined") {
  auroraObserver = new ResizeObserver(scheduleAuroraResize);
  auroraObserver.observe(aurora);
}
window.addEventListener("resize", scheduleAuroraResize, { passive: true });

function frame(now) {
  if (document.hidden) {
    requestAnimationFrame(frame);
    return;
  }
  if (now - lastFrame < 33) {
    requestAnimationFrame(frame);
    return;
  }
  lastFrame = now;
  const rect = aurora?.getBoundingClientRect();
  if (rect && rect.width > 1 && rect.height > 1) {
    if (state.motion) {
      if (!staticDrawn) {
        drawAurora(rect.width, rect.height, state.backdrop, 0);
        staticDrawn = true;
      }
    } else {
      staticDrawn = false;
      drawAurora(rect.width, rect.height, state.backdrop, now);
    }
  }
  if (now - lastSample > 260) {
    lastSample = now;
    sampleBackdrop();
  }
  requestAnimationFrame(frame);
}

/* --------------------------------------------------------------------------
   Adaptive tone
   -------------------------------------------------------------------------- */

function readPixel(data, width, x, y) {
  const i = (y * width + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}

function averageRegion(data, sw, sh, x0, y0, x1, y1) {
  const steps = 6;
  let r = 0;
  let g = 0;
  let b = 0;
  let count = 0;
  for (let iy = 0; iy < steps; iy++) {
    for (let ix = 0; ix < steps; ix++) {
      const fx = x0 + ((ix + 0.5) / steps) * (x1 - x0);
      const fy = y0 + ((iy + 0.5) / steps) * (y1 - y0);
      const px = clamp(Math.floor(fx * sw), 0, sw - 1);
      const py = clamp(Math.floor(fy * sh), 0, sh - 1);
      const [pr, pg, pb] = readPixel(data, sw, px, py);
      r += pr;
      g += pg;
      b += pb;
      count++;
    }
  }
  return [r / count, g / count, b / count];
}

function lumaOf([r, g, b]) {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function sampleBackdrop() {
  if (!sampleCtx || !aurora || !app) return;
  const appRect = app.getBoundingClientRect();
  if (appRect.width < 4 || appRect.height < 4) return;

  sampleCtx.clearRect(0, 0, sampleCanvas.width, sampleCanvas.height);
  sampleCtx.drawImage(aurora, 0, 0, sampleCanvas.width, sampleCanvas.height);
  let data;
  try {
    data = sampleCtx.getImageData(0, 0, sampleCanvas.width, sampleCanvas.height).data;
  } catch {
    return;
  }

  for (const element of $$("[data-adapt]")) {
    const rect = element.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) continue;

    const x0 = clamp((rect.left - appRect.left) / appRect.width, 0, 0.995);
    const y0 = clamp((rect.top - appRect.top) / appRect.height, 0, 0.995);
    const x1 = clamp((rect.right - appRect.left) / appRect.width, x0 + 0.005, 1);
    const y1 = clamp((rect.bottom - appRect.top) / appRect.height, y0 + 0.005, 1);

    const [r, g, b] = averageRegion(
      data,
      sampleCanvas.width,
      sampleCanvas.height,
      x0,
      y0,
      x1,
      y1,
    );
    const luma = lumaOf([r, g, b]);

    element.style.setProperty("--avg-r", Math.round(r));
    element.style.setProperty("--avg-g", Math.round(g));
    element.style.setProperty("--avg-b", Math.round(b));
    element.style.setProperty("--luma", luma.toFixed(3));

    const flips = element.dataset.adapt === "flip";
    const tone = flips
      ? luma > 0.55
        ? "light"
        : "dark"
      : element.dataset.tone || "dark";
    if (flips) element.dataset.tone = tone;

    const baseAlpha =
      tone === "light"
        ? clamp(0.1 + luma * 0.12, 0.1, 0.24)
        : clamp(0.12 + (1 - luma) * 0.2, 0.12, 0.34);
    const boost = parseFloat(getComputedStyle(element).getPropertyValue("--alpha-boost")) || 0;
    const alpha = clamp(baseAlpha + boost, 0, 1);

    const base = tone === "light" ? [255, 255, 255] : [16, 19, 28];
    const tint = [r, g, b].map((value, index) =>
      Math.round(value * 0.42 + base[index] * 0.58),
    );

    element.style.setProperty("--sample-alpha", alpha.toFixed(2));
    element.style.setProperty("--sample-tint", tint.join(" "));
  }

  updateContrastSummary();
}

/* --------------------------------------------------------------------------
   Contrast report
   -------------------------------------------------------------------------- */

function parseColor(value) {
  const match = String(value).match(/rgba?\(([^)]+)\)/);
  if (!match) return null;
  const parts = match[1]
    .split(/[,\s/]+/)
    .filter(Boolean)
    .map(Number);
  return [parts[0] || 0, parts[1] || 0, parts[2] || 0, parts[3] ?? 1];
}

function parseTint(element) {
  const style = getComputedStyle(element);
  const raw = style.getPropertyValue("--tone-tint").trim();
  const numbers = (raw.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  const alpha = parseFloat(style.getPropertyValue("--tone-tint-a")) || 0.3;
  return {
    tint: numbers.length >= 3 ? numbers.slice(0, 3) : [16, 19, 28],
    alpha: clamp(alpha, 0, 1),
  };
}

function glassBackground(element) {
  const { tint, alpha } = parseTint(element);
  const avg = [
    parseFloat(element.style.getPropertyValue("--avg-r")) || tint[0],
    parseFloat(element.style.getPropertyValue("--avg-g")) || tint[1],
    parseFloat(element.style.getPropertyValue("--avg-b")) || tint[2],
  ];
  return [
    tint[0] * alpha + avg[0] * (1 - alpha),
    tint[1] * alpha + avg[1] * (1 - alpha),
    tint[2] * alpha + avg[2] * (1 - alpha),
  ];
}

function channel(value) {
  const v = value / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

function luminance(color) {
  return 0.2126 * channel(color[0]) + 0.7152 * channel(color[1]) + 0.0722 * channel(color[2]);
}

function contrastRatio(foreground, background) {
  const a = luminance(foreground);
  const b = luminance(background);
  const light = Math.max(a, b);
  const dark = Math.min(a, b);
  return (light + 0.05) / (dark + 0.05);
}

function isLargeText(element) {
  const style = getComputedStyle(element);
  const size = parseFloat(style.fontSize) || 0;
  const weight = parseInt(style.fontWeight, 10) || 400;
  return size >= 24 || (size >= 18.66 && weight >= 700);
}

function effectiveOpacity(element) {
  let node = element;
  let opacity = 1;
  while (node && node.nodeType === 1) {
    const value = parseFloat(getComputedStyle(node).opacity);
    if (Number.isFinite(value)) opacity *= value;
    node = node.parentElement;
  }
  return clamp(opacity, 0, 1);
}

function compositeOver(foreground, background, alpha) {
  const a = clamp(alpha, 0, 1);
  return [
    foreground[0] * a + background[0] * (1 - a),
    foreground[1] * a + background[1] * (1 - a),
    foreground[2] * a + background[2] * (1 - a),
  ];
}

function textRatio(element, background) {
  const raw = parseColor(getComputedStyle(element).color) || [255, 255, 255, 1];
  const alpha = clamp((raw[3] ?? 1) * effectiveOpacity(element), 0, 1);
  return contrastRatio(compositeOver(raw, background, alpha), background);
}

function contrastReport() {
  const chromeVisible = !state.sheetOpen;
  const panelVisible = () => !mobileQuery?.matches || panel.classList.contains("open");
  const panelBg = [16, 19, 27];
  const targets = [
    {
      label: "Toolbar title",
      element: $(".toolbar-title"),
      background: () => glassBackground(toolbar),
      visible: () => chromeVisible,
    },
    {
      label: "Save button",
      element: $(".save-btn"),
      background: () => [255, 107, 74],
      visible: () => chromeVisible,
    },
    {
      label: "Selected tab",
      element: $('.tab[aria-current="page"] span'),
      background: () => glassBackground(tabbar),
      visible: () => chromeVisible && !state.tabCompact,
    },
    {
      label: "Unselected tab",
      element: $('.tab:not([aria-current="page"]) span'),
      background: () => glassBackground(tabbar),
      visible: () => chromeVisible && !state.tabCompact,
    },
    {
      label: "Player title",
      element: $(".play-title"),
      background: () => glassBackground(playPill),
      visible: () => chromeVisible && !state.tabCompact,
    },
    {
      label: "Player subtitle",
      element: $(".play-sub"),
      background: () => glassBackground(playPill),
      visible: () => chromeVisible && !state.tabCompact,
    },
    {
      label: "Mini player title",
      element: $(".mini-copy span"),
      background: () => glassBackground(tabbar),
      visible: () => chromeVisible && state.tabCompact,
    },
    {
      label: "Mini player subtitle",
      element: $(".mini-copy small"),
      background: () => glassBackground(tabbar),
      visible: () => chromeVisible && state.tabCompact,
    },
    {
      label: "Hero title",
      element: $("#hero h1"),
      background: () => [8, 11, 18],
      visible: () => chromeVisible,
    },
    {
      label: "Hero copy",
      element: $(".hero-copy"),
      background: () => [8, 11, 18],
      visible: () => chromeVisible,
    },
    {
      label: "Hero meta",
      element: $(".hero-meta"),
      background: () => [8, 11, 18],
      visible: () => chromeVisible,
    },
    {
      label: "Section heading",
      element: $(".section-head h2"),
      background: () => [8, 11, 18],
      visible: () => chromeVisible,
    },
    {
      label: "Section time",
      element: $(".section-head span"),
      background: () => [8, 11, 18],
      visible: () => chromeVisible,
    },
    {
      label: "Moment title",
      element: $(".moment-copy h3"),
      background: () => [11, 15, 24],
      visible: () => chromeVisible,
    },
    {
      label: "Moment meta",
      element: $(".moment-copy p"),
      background: () => [11, 15, 24],
      visible: () => chromeVisible,
    },
    {
      label: "Moment tag",
      element: $(".moment-tag"),
      background: () => [11, 15, 24],
      visible: () => chromeVisible,
    },
    {
      label: "Sheet title",
      element: $("#sheetTitle"),
      background: () => glassBackground(sheet),
      visible: () => state.sheetOpen,
    },
    {
      label: "Sheet note",
      element: $(".sheet-note"),
      background: () => glassBackground(sheet),
      visible: () => state.sheetOpen,
    },
    {
      label: "Sheet action",
      element: $(".share-target"),
      background: () => compositeOver([255, 255, 255], glassBackground(sheet), 0.08),
      visible: () => state.sheetOpen,
    },
    {
      label: "Menu item",
      element: $(".menu-item"),
      background: () => glassBackground(menu),
      visible: () => state.menuOpen,
    },
    {
      label: "Panel kicker",
      element: $(".panel-kicker"),
      background: () => panelBg,
      visible: panelVisible,
    },
    {
      label: "Panel label",
      element: $(".control-label"),
      background: () => panelBg,
      visible: panelVisible,
    },
    {
      label: "Panel copy",
      element: $(".panel-copy"),
      background: () => panelBg,
      visible: panelVisible,
    },
    {
      label: "Panel footer",
      element: $(".panel-foot"),
      background: () => panelBg,
      visible: panelVisible,
    },
  ];

  return targets
    .filter((target) => target.element && (!target.visible || target.visible()))
    .map((target) => {
      const background = target.background();
      const ratio = textRatio(target.element, background);
      const threshold = isLargeText(target.element) ? 3 : 4.5;
      return {
        label: target.label,
        ratio: round(ratio, 2),
        threshold,
        pass: ratio >= threshold,
      };
    });
}

function updateContrastSummary() {
  if (!contrastReportEl) return;
  const report = contrastReport();
  if (!report.length) return;
  const lowest = report.reduce((min, item) => (item.ratio < min.ratio ? item : min), report[0]);
  const pass = report.every((item) => item.pass);
  contrastReportEl.textContent = pass
    ? `Lowest ${lowest.ratio}:1 (${lowest.label}) · WCAG 2.2 AA pass (sampled backdrop).`
    : `Lowest ${lowest.ratio}:1 (${lowest.label}) · needs tuning.`;
  contrastReportEl.dataset.pass = pass ? "true" : "false";
  contrastReportEl.style.color = pass ? "" : "#ffb4a2";
}

/* --------------------------------------------------------------------------
   Scroll and tab bar
   -------------------------------------------------------------------------- */

function setTabCompact(compact) {
  if (state.tabCompact === compact) return;
  suspendLens(tabbar, 420);
  state.tabCompact = compact;
  tabbar.classList.toggle("compact", compact);
  playPill.classList.toggle("compact", compact);
  const player = $(".tabbar-player");
  if (player) player.setAttribute("aria-hidden", String(!compact));
}

function onScroll() {
  const top = appScroll.scrollTop;
  scrollEdge.classList.toggle("visible", top > 6);
  if (top > 48 && top > lastTop + 2) setTabCompact(true);
  else if (top < lastTop - 2 || top < 24) setTabCompact(false);
  lastTop = top;
}

/* --------------------------------------------------------------------------
   Press feedback
   -------------------------------------------------------------------------- */

function pressGlass(event) {
  const glass = event.target.closest(".glass");
  if (!glass) return;
  const rect = glass.getBoundingClientRect();
  glass.style.setProperty("--px", `${event.clientX - rect.left}px`);
  glass.style.setProperty("--py", `${event.clientY - rect.top}px`);
  glass.classList.add("pressed", "touch-glow");
  window.setTimeout(() => glass.classList.remove("pressed"), 180);
  window.setTimeout(() => glass.classList.remove("touch-glow"), 420);
}

/* --------------------------------------------------------------------------
   Cluster
   -------------------------------------------------------------------------- */

function setCluster(open) {
  if (state.clusterOpen === open) return;
  suspendLens(cluster, 480);
  state.clusterOpen = open;
  cluster.classList.toggle("open", open);
  clusterToggle.setAttribute("aria-expanded", String(open));
  const actions = $(".cluster-actions", cluster);
  if (actions) actions.setAttribute("aria-hidden", String(!open));
  clearTimeout(clusterFocusTimer);
  if (open) {
    clusterFocusTimer = window.setTimeout(() => $(".cluster-action", cluster)?.focus(), 260);
  } else if (cluster.contains(document.activeElement) && document.activeElement !== clusterToggle) {
    clusterToggle.focus();
  }
}

/* --------------------------------------------------------------------------
   Sheet
   -------------------------------------------------------------------------- */

function setSheetFull(full) {
  state.sheetFull = full;
  sheet.classList.toggle("full", full);
  if (sheetExpand) {
    sheetExpand.setAttribute("aria-label", full ? "Collapse sheet" : "Expand sheet");
  }
  window.setTimeout(sampleBackdrop, 320);
}

function openSheet() {
  if (state.sheetOpen) return;
  if (panel.classList.contains("open")) {
    panel.classList.remove("open");
    panelToggle.setAttribute("aria-expanded", "false");
    syncPanelA11y();
  }
  lastFocus = document.activeElement;
  state.sheetOpen = true;
  state.sheetFull = false;
  app.classList.add("sheet-open");
  sheet.classList.remove("full");
  sheet.classList.add("open");
  sheetScrim.classList.add("open");
  syncOverlayState();
  sheet.setAttribute("aria-hidden", "false");
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-modal", "true");
  if (sheetExpand) sheetExpand.setAttribute("aria-label", "Expand sheet");

  const appRect = app.getBoundingClientRect();
  const source = shareButton.getBoundingClientRect();
  const origin = clamp(source.left + source.width / 2 - appRect.left, 24, appRect.width - 24);
  sheet.style.transformOrigin = `${origin}px 100%`;
  clearTimeout(sheetFocusTimer);
  sheetFocusTimer = window.setTimeout(() => sheetClose?.focus(), 80);
}

function closeSheet() {
  if (!state.sheetOpen) return;
  clearTimeout(sheetFocusTimer);
  state.sheetOpen = false;
  state.sheetFull = false;
  app.classList.remove("sheet-open");
  sheet.classList.remove("open", "full");
  sheetScrim.classList.remove("open");
  sheet.setAttribute("aria-hidden", "true");
  syncOverlayState();
  sheet.removeAttribute("role");
  sheet.removeAttribute("aria-modal");
  if (lastFocus instanceof HTMLElement) lastFocus.focus();
}

function trapSheetFocus(event) {
  if (!state.sheetOpen || event.key !== "Tab") return;
  const focusables = $$(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    sheet,
  ).filter((element) => !element.disabled && element.offsetParent !== null);
  if (focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/* --------------------------------------------------------------------------
   Menu
   -------------------------------------------------------------------------- */

function openMenu() {
  if (state.menuOpen) return;
  if (panel.classList.contains("open")) {
    panel.classList.remove("open");
    panelToggle.setAttribute("aria-expanded", "false");
    syncPanelA11y();
  }
  state.menuOpen = true;
  const appRect = app.getBoundingClientRect();
  const source = moreButton.getBoundingClientRect();
  const originX = source.left + source.width / 2 - appRect.left - menu.offsetLeft;
  const originY = source.top + source.height / 2 - appRect.top - menu.offsetTop;
  menu.style.transformOrigin = `${originX}px ${originY}px`;
  menu.classList.add("open");
  menu.setAttribute("aria-hidden", "false");
  moreButton.setAttribute("aria-expanded", "true");
  syncOverlayState();
  clearTimeout(menuFocusTimer);
  menuFocusTimer = window.setTimeout(() => $(".menu-item", menu)?.focus(), 60);
}

function closeMenu(restoreFocus = true) {
  if (!state.menuOpen) return;
  clearTimeout(menuFocusTimer);
  state.menuOpen = false;
  menu.classList.remove("open");
  menu.setAttribute("aria-hidden", "true");
  moreButton.setAttribute("aria-expanded", "false");
  syncOverlayState();
  if (restoreFocus) moreButton.focus();
}

/* --------------------------------------------------------------------------
   Material and accessibility modes
   -------------------------------------------------------------------------- */

function applyLensState() {
  const reducedTransparency =
    state.transparency ||
    window.matchMedia?.("(prefers-reduced-transparency: reduce)")?.matches;
  const shouldLens =
    state.refraction && state.material !== "off" && !reducedTransparency && supportsLens();

  if (!shouldLens) {
    for (const controller of lensControllers.values()) controller.destroy();
    lensControllers.clear();
    for (const element of $$("[data-lens]")) {
      element.style.removeProperty("--lens");
      element.style.removeProperty("--glass-lens");
    }
    return;
  }

  const targets = [toolbar, tabbar, playPill, cluster].filter(Boolean);
  for (const element of targets) {
    if (lensControllers.has(element)) continue;
    const controller = attachLens(element, {
      bevel: 26,
      maxDisplacement: 16,
      falloff: 1.8,
      mapSize: 256,
    });
    lensControllers.set(element, controller);
  }
}

function suspendLens(element, duration = 420) {
  const controller = lensControllers.get(element);
  if (controller) {
    controller.destroy();
    lensControllers.delete(element);
  }
  clearTimeout(lensSuspendTimers.get(element));
  const timer = window.setTimeout(() => {
    lensSuspendTimers.delete(element);
    applyLensState();
  }, duration);
  lensSuspendTimers.set(element, timer);
}

function syncRadio(name, value) {
  const input = document.querySelector(`input[name="${name}"][value="${value}"]`);
  if (input) input.checked = true;
}

function setMaterial(value) {
  state.material = value;
  document.documentElement.dataset.material = value;
  syncRadio("material", value);
  applyLensState();
  sampleBackdrop();
}

function setRefraction(value) {
  state.refraction = value;
  const input = $("#refraction");
  if (input) input.checked = value;
  applyLensState();
}

function setBackdrop(value) {
  state.backdrop = value;
  syncRadio("backdrop", value);
  staticDrawn = false;
  resizeAurora();
}

function setTransparency(value) {
  state.transparency = value;
  const input = $("#reduceTransparency");
  if (input) input.checked = value;
  if (value) document.documentElement.dataset.transparency = "reduce";
  else delete document.documentElement.dataset.transparency;
  applyLensState();
}

function setContrast(value) {
  state.contrast = value;
  const input = $("#increaseContrast");
  if (input) input.checked = value;
  if (value) document.documentElement.dataset.contrast = "high";
  else delete document.documentElement.dataset.contrast;
}

function setMotion(value) {
  const forced = Boolean(reducedMotionQuery?.matches);
  state.motion = forced ? true : value;
  const input = $("#reduceMotion");
  if (input) input.checked = state.motion;
  if (state.motion) document.documentElement.dataset.motion = "reduce";
  else delete document.documentElement.dataset.motion;
  staticDrawn = false;
}

function buildAnnotations() {
  if (annotations) return annotations;
  annotations = document.createElement("div");
  annotations.id = "annotations";
  annotations.setAttribute("aria-hidden", "true");
  const items = [
    { text: "Lensing + rim", style: { top: "92px", left: "24px" } },
    { text: "Functional layer", style: { bottom: "148px", left: "24px" } },
    { text: "Merge / recede", style: { bottom: "84px", left: "24px" } },
    { text: "Pop from source", style: { top: "96px", right: "24px" } },
    { text: "Adaptive tone", style: { bottom: "148px", right: "24px" } },
  ];
  for (const item of items) {
    const label = document.createElement("span");
    label.className = "annotation";
    label.textContent = item.text;
    Object.assign(label.style, item.style);
    annotations.appendChild(label);
  }
  app.appendChild(annotations);
  return annotations;
}

function setAnnotate(value) {
  state.annotate = value;
  const input = $("#annotate");
  if (input) input.checked = value;
  const layer = buildAnnotations();
  layer.classList.toggle("visible", value);
}

function syncOverlayState() {
  document.body.classList.toggle("overlay-open", state.sheetOpen || state.menuOpen);
}

function syncPanelA11y() {
  const hidden = Boolean(mobileQuery?.matches) && !panel.classList.contains("open");
  if (hidden) {
    panel.setAttribute("inert", "");
    panel.setAttribute("aria-hidden", "true");
  } else {
    panel.removeAttribute("inert");
    panel.removeAttribute("aria-hidden");
  }
}

/* --------------------------------------------------------------------------
   Events
   -------------------------------------------------------------------------- */

app.addEventListener("pointerdown", pressGlass);
app.addEventListener("pointerup", (event) => {
  const glass = event.target.closest(".glass");
  if (glass) glass.classList.remove("pressed");
});

appScroll.addEventListener(
  "scroll",
  () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      onScroll();
    });
  },
  { passive: true },
);

clusterToggle.addEventListener("click", () => setCluster(!state.clusterOpen));
$$(".cluster-action", cluster).forEach((button) => {
  button.addEventListener("click", () => setCluster(false));
});

shareButton.addEventListener("click", openSheet);
sheetClose.addEventListener("click", closeSheet);
sheetScrim.addEventListener("click", closeSheet);
sheetExpand.addEventListener("click", () => setSheetFull(!state.sheetFull));

moreButton.addEventListener("click", () => {
  if (state.menuOpen) closeMenu();
  else openMenu();
});

$$(".menu-item", menu).forEach((item) => {
  item.addEventListener("click", () => closeMenu());
});

panelToggle.addEventListener("click", () => {
  const open = panel.classList.toggle("open");
  panelToggle.setAttribute("aria-expanded", String(open));
  syncPanelA11y();
  if (open) {
    window.setTimeout(() => panel.querySelector("input, button")?.focus(), 120);
  } else {
    panelToggle.focus();
  }
});

document.addEventListener(
  "pointerdown",
  (event) => {
    if (
      state.menuOpen &&
      !menu.contains(event.target) &&
      !moreButton.contains(event.target)
    ) {
      closeMenu(false);
    }
    if (
      panel.classList.contains("open") &&
      !panel.contains(event.target) &&
      !panelToggle.contains(event.target)
    ) {
      panel.classList.remove("open");
      panelToggle.setAttribute("aria-expanded", "false");
      syncPanelA11y();
      panelToggle.focus();
    }
  },
  { passive: true },
);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (state.menuOpen) closeMenu();
    else if (state.sheetOpen) closeSheet();
    else if (state.clusterOpen) setCluster(false);
    else if (panel.classList.contains("open")) {
      panel.classList.remove("open");
      panelToggle.setAttribute("aria-expanded", "false");
      syncPanelA11y();
      panelToggle.focus();
    }
  }
  trapSheetFocus(event);
});

for (const input of $$('input[name="material"]')) {
  input.addEventListener("change", () => {
    if (input.checked) setMaterial(input.value);
  });
}

for (const input of $$('input[name="backdrop"]')) {
  input.addEventListener("change", () => {
    if (input.checked) setBackdrop(input.value);
  });
}

$("#refraction")?.addEventListener("change", (event) => {
  setRefraction(event.target.checked);
});

$("#reduceTransparency")?.addEventListener("change", (event) => {
  setTransparency(event.target.checked);
});

$("#increaseContrast")?.addEventListener("change", (event) => {
  setContrast(event.target.checked);
});

$("#reduceMotion")?.addEventListener("change", (event) => {
  setMotion(event.target.checked);
});

$("#annotate")?.addEventListener("change", (event) => {
  setAnnotate(event.target.checked);
});

const reducedTransparencyQuery = window.matchMedia?.("(prefers-reduced-transparency: reduce)");
const reducedMotionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
const moreContrastQuery = window.matchMedia?.("(prefers-contrast: more)");

if (reducedTransparencyQuery?.matches) setTransparency(true);
if (reducedMotionQuery?.matches) setMotion(true);
if (moreContrastQuery?.matches) setContrast(true);

reducedTransparencyQuery?.addEventListener?.("change", (event) => setTransparency(event.matches));
reducedMotionQuery?.addEventListener?.("change", (event) => setMotion(event.matches));
moreContrastQuery?.addEventListener?.("change", (event) => setContrast(event.matches));
mobileQuery?.addEventListener?.("change", syncPanelA11y);

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */

document.documentElement.dataset.material = state.material;
syncPanelA11y();
syncOverlayState();
resizeAurora();
applyLensState();
sampleBackdrop();
requestAnimationFrame(frame);

window.__demo = {
  getState() {
    return { ...state };
  },
  setMaterial,
  setRefraction,
  setBackdrop,
  setTransparency,
  setContrast,
  setMotion,
  setAnnotate,
  openSheet,
  closeSheet,
  toggleSheetSize: () => setSheetFull(!state.sheetFull),
  openMenu,
  closeMenu,
  toggleCluster: () => setCluster(!state.clusterOpen),
  sampleBackdrop,
  contrastReport,
};
