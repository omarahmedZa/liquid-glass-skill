/**
 * Liquid Glass lens engine.
 *
 * Generates a rounded-rect displacement map and applies it to an element's
 * backdrop with an SVG filter. Chromium-only; every other browser keeps the
 * CSS blur + rim fallback. No dependencies.
 *
 * The map encodes the inward surface normal in R/G (128 = no displacement)
 * and leaves B neutral. `feDisplacementMap` reads R/G with a scale of
 * 2 * maxDisplacement.
 */

const SVG_NS = "http://www.w3.org/2000/svg";
const FILTER_HOST_ID = "liquid-glass-lens-host";

const DEFAULTS = Object.freeze({
  radius: 24,
  bevel: 24,
  maxDisplacement: 18,
  falloff: 1.8,
  mapSize: 256,
  blur: 0,
  settle: 120,
});

let sequence = 0;

/**
 * Signed distance to a rounded rectangle. Negative inside, positive outside.
 * The radius is clamped to half the short side.
 */
export function roundedRectSDF(x, y, width, height, radius) {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  const qx = Math.abs(x - width / 2) - (width / 2 - r);
  const qy = Math.abs(y - height / 2) - (height / 2 - r);
  return (
    Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
    Math.min(Math.max(qx, qy), 0) -
    r
  );
}

function finite(value, fallback) {
  return Number.isFinite(value) ? value : fallback;
}

/**
 * Build the RGBA displacement field for a rounded rectangle.
 * R/G = 128 + inward normal * amount / maxDisplacement * 127
 */
export function computeDisplacementField({
  width,
  height,
  radius = DEFAULTS.radius,
  bevel = DEFAULTS.bevel,
  maxDisplacement = DEFAULTS.maxDisplacement,
  falloff = DEFAULTS.falloff,
  mapSize = DEFAULTS.mapSize,
} = {}) {
  if (!Number.isFinite(width) || width <= 0) {
    throw new RangeError("width must be a positive finite number");
  }
  if (!Number.isFinite(height) || height <= 0) {
    throw new RangeError("height must be a positive finite number");
  }

  const w = width;
  const h = height;
  const r = Math.max(0, Math.min(finite(radius, DEFAULTS.radius), w / 2, h / 2));
  const b = Math.max(1, Math.min(finite(bevel, DEFAULTS.bevel), Math.min(w, h) / 2));
  const maxD = Math.max(0, finite(maxDisplacement, DEFAULTS.maxDisplacement));
  const fall = Math.max(0.2, finite(falloff, DEFAULTS.falloff));
  const target = Math.max(2, finite(mapSize, DEFAULTS.mapSize));

  const scale = Math.min(1, target / Math.max(w, h));
  const mw = Math.max(2, Math.round(w * scale));
  const mh = Math.max(2, Math.round(h * scale));
  const data = new Uint8ClampedArray(mw * mh * 4);

  for (let y = 0; y < mh; y++) {
    for (let x = 0; x < mw; x++) {
      const i = (y * mw + x) * 4;
      data[i] = 128;
      data[i + 1] = 128;
      data[i + 2] = 128;
      data[i + 3] = 255;

      if (maxD === 0) continue;

      const px = (x + 0.5) / scale;
      const py = (y + 0.5) / scale;
      const depth = -roundedRectSDF(px, py, w, h, r);
      if (depth < 0 || depth >= b) continue;

      const t = 1 - depth / b;
      const amount = maxD * Math.pow(t, fall);

      const e = 0.5;
      const gx =
        roundedRectSDF(px + e, py, w, h, r) -
        roundedRectSDF(px - e, py, w, h, r);
      const gy =
        roundedRectSDF(px, py + e, w, h, r) -
        roundedRectSDF(px, py - e, w, h, r);
      const length = Math.hypot(gx, gy);
      if (length === 0) continue;

      const nx = -gx / length;
      const ny = -gy / length;
      data[i] = clampByte(128 + (nx * amount * 127) / maxD);
      data[i + 1] = clampByte(128 + (ny * amount * 127) / maxD);
    }
  }

  return { width: mw, height: mh, data, maxDisplacement: maxD };
}

function clampByte(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

/**
 * SVG filter markup for the lens. `blur` is optional; keep it 0 when the
 * element already has a CSS blur so the backdrop is not blurred twice.
 */
export function buildFilterMarkup(id, dataUrl, scale, { blur = 0 } = {}) {
  const blurNode =
    blur > 0
      ? `<feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="soft"/>`
      : `<feGaussianBlur in="SourceGraphic" stdDeviation="0" result="soft"/>`;

  return `<filter id="${id}" filterUnits="objectBoundingBox" primitiveUnits="userSpaceOnUse" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">
  <feImage href="${dataUrl}" preserveAspectRatio="none" result="map"/>
  ${blurNode}
  <feDisplacementMap in="soft" in2="map" scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>
</filter>`;
}

/**
 * Chromium is currently the only engine that renders SVG filters inside
 * backdrop-filter. Safari and Firefox keep the CSS fallback.
 */
export function supportsLens() {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  if (typeof CSS === "undefined" || typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const chromium = /Chrome\/|Chromium\/|Edg\/|OPR\//.test(ua) && !/CriOS|FxiOS|Firefox/.test(ua);
  if (!chromium) return false;
  return (
    CSS.supports("backdrop-filter", "blur(1px)") ||
    CSS.supports("-webkit-backdrop-filter", "blur(1px)")
  );
}

function ensureFilterHost() {
  let host = document.getElementById(FILTER_HOST_ID);
  if (host) return host;
  host = document.createElementNS(SVG_NS, "svg");
  host.id = FILTER_HOST_ID;
  host.setAttribute("aria-hidden", "true");
  host.setAttribute("focusable", "false");
  host.style.cssText =
    "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none";
  document.body.appendChild(host);
  return host;
}

function readGeometry(element) {
  const rect = element.getBoundingClientRect();
  const width = Math.round(rect.width || element.offsetWidth || 0);
  const height = Math.round(rect.height || element.offsetHeight || 0);
  if (width < 4 || height < 4) return null;

  const style = getComputedStyle(element);
  const rawRadius = parseFloat(style.borderTopLeftRadius) || 0;
  return { width, height, radius: rawRadius };
}

function makeMap(element, options) {
  const geometry = readGeometry(element);
  if (!geometry) return null;

  const field = computeDisplacementField({
    ...geometry,
    bevel: options.bevel,
    maxDisplacement: options.maxDisplacement,
    falloff: options.falloff,
    mapSize: options.mapSize,
  });

  const canvas = document.createElement("canvas");
  canvas.width = field.width;
  canvas.height = field.height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const image = context.createImageData(field.width, field.height);
  image.data.set(field.data);
  context.putImageData(image, 0, 0);

  return {
    url: canvas.toDataURL("image/png"),
    scale: 2 * field.maxDisplacement,
    maxDisplacement: field.maxDisplacement,
  };
}

function setLens(element, value) {
  element.style.setProperty("--lens", value);
  element.style.setProperty("--glass-lens", value);
}

/**
 * Attach the lens to one element. Returns a small controller. Safe to call
 * on unsupported browsers: it becomes a no-op and the CSS fallback wins.
 */
export function attachLens(element, options = {}) {
  if (!element || typeof element.style === "undefined" || !supportsLens()) {
    return { update() {}, destroy() {} };
  }

  const opts = { ...DEFAULTS, ...options };
  const host = ensureFilterHost();
  const id = `lg-lens-${++sequence}`;
  let filter = null;
  let timer = 0;
  let disposed = false;

  const removeFilter = () => {
    if (filter) {
      filter.remove();
      filter = null;
    }
  };

  const apply = () => {
    if (disposed) return;
    const map = makeMap(element, opts);
    if (!map) return;
    removeFilter();

    filter = document.createElementNS(SVG_NS, "filter");
    filter.setAttribute("id", id);
    filter.setAttribute("filterUnits", "objectBoundingBox");
    filter.setAttribute("primitiveUnits", "userSpaceOnUse");
    filter.setAttribute("x", "0");
    filter.setAttribute("y", "0");
    filter.setAttribute("width", "1");
    filter.setAttribute("height", "1");
    filter.setAttribute("color-interpolation-filters", "sRGB");
    filter.innerHTML = buildFilterMarkup(id, map.url, map.scale, { blur: opts.blur })
      .replace(/^<filter[^>]*>/, "")
      .replace(/<\/filter>\s*$/, "");
    host.appendChild(filter);
    setLens(element, `url(#${id})`);
  };

  const schedule = () => {
    if (disposed) return;
    clearTimeout(timer);
    timer = setTimeout(apply, opts.settle);
  };

  const observer = new ResizeObserver(schedule);
  observer.observe(element);
  apply();

  return {
    update(next = {}) {
      Object.assign(opts, next);
      schedule();
    },
    destroy() {
      disposed = true;
      clearTimeout(timer);
      observer.disconnect();
      removeFilter();
      setLens(element, "");
      element.style.removeProperty("--lens");
      element.style.removeProperty("--glass-lens");
    },
  };
}
