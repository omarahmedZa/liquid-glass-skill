/**
 * Static aurora frame for the demo shell. Interactions and adaptive sampling
 * are added in the next task.
 */

const canvas = document.getElementById("aurora");
const context = canvas?.getContext("2d");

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

function drawAurora(width, height, palette = "mixed") {
  if (!context || width <= 1 || height <= 1) return;

  context.clearRect(0, 0, width, height);

  const base = context.createLinearGradient(0, 0, width, height);
  if (palette === "light") {
    base.addColorStop(0, "#d8e8f2");
    base.addColorStop(0.45, "#aac4dd");
    base.addColorStop(1, "#6f86a8");
  } else if (palette === "dark") {
    base.addColorStop(0, "#070b15");
    base.addColorStop(0.55, "#10142a");
    base.addColorStop(1, "#05070d");
  } else {
    base.addColorStop(0, "#0b1220");
    base.addColorStop(0.55, "#12162b");
    base.addColorStop(1, "#070910");
  }
  context.fillStyle = base;
  context.fillRect(0, 0, width, height);

  if (palette === "light") {
    blob(context, width * 0.18, height * 0.12, width * 0.85, [
      [0, "rgba(255, 247, 226, 0.95)"],
      [0.26, "rgba(255, 229, 197, 0.62)"],
      [0.58, "rgba(255, 196, 168, 0.26)"],
      [1, "rgba(255, 196, 168, 0)"],
    ]);
    blob(context, width * 0.82, height * 0.74, width * 0.72, [
      [0, "rgba(74, 114, 168, 0.5)"],
      [0.55, "rgba(74, 114, 168, 0.18)"],
      [1, "rgba(74, 114, 168, 0)"],
    ]);
  } else {
    blob(context, width * 0.12, height * 0.13, width * 0.78, [
      [0, "rgba(214, 249, 255, 0.96)"],
      [0.18, "rgba(150, 224, 255, 0.62)"],
      [0.45, "rgba(80, 150, 230, 0.24)"],
      [1, "rgba(80, 150, 230, 0)"],
    ]);
    blob(context, width * 0.72, height * 0.06, width * 0.62, [
      [0, "rgba(255, 206, 176, 0.58)"],
      [0.42, "rgba(255, 146, 120, 0.2)"],
      [1, "rgba(255, 146, 120, 0)"],
    ]);
    blob(context, width * 0.9, height * 0.74, width * 0.8, [
      [0, "rgba(104, 58, 196, 0.68)"],
      [0.46, "rgba(68, 38, 140, 0.3)"],
      [1, "rgba(68, 38, 140, 0)"],
    ]);
    blob(context, width * 0.06, height * 0.86, width * 0.62, [
      [0, "rgba(18, 126, 132, 0.42)"],
      [0.55, "rgba(18, 126, 132, 0.14)"],
      [1, "rgba(18, 126, 132, 0)"],
    ]);
  }

  // A soft ribbon of light across the upper third.
  const ribbon = context.createLinearGradient(0, height * 0.18, width, height * 0.36);
  ribbon.addColorStop(0, "rgba(255, 255, 255, 0)");
  ribbon.addColorStop(0.36, palette === "light" ? "rgba(255,255,255,0.22)" : "rgba(170, 240, 255, 0.16)");
  ribbon.addColorStop(0.55, palette === "light" ? "rgba(255,255,255,0.1)" : "rgba(120, 180, 255, 0.08)");
  ribbon.addColorStop(1, "rgba(255, 255, 255, 0)");
  context.fillStyle = ribbon;
  context.fillRect(0, height * 0.12, width, height * 0.3);

  // Deterministic stars, denser toward the bottom.
  const random = seeded(42);
  for (let i = 0; i < 110; i++) {
    const x = random() * width;
    const y = random() * height;
    const alpha = 0.12 + random() * 0.5;
    const radius = random() > 0.92 ? 1.4 : 0.7;
    context.fillStyle = `rgba(235, 248, 255, ${alpha})`;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }

  // Vignette to keep the content layer readable.
  const vignette = context.createRadialGradient(
    width * 0.5,
    height * 0.42,
    width * 0.2,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.82,
  );
  vignette.addColorStop(0, "rgba(3, 5, 10, 0)");
  vignette.addColorStop(0.62, "rgba(3, 5, 10, 0.08)");
  vignette.addColorStop(1, "rgba(3, 5, 10, 0.5)");
  context.fillStyle = vignette;
  context.fillRect(0, 0, width, height);
}

function resize() {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  if (context) {
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawAurora(width, height, "mixed");
  }
}

resize();

if (typeof ResizeObserver !== "undefined" && canvas) {
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
}

window.addEventListener("resize", resize, { passive: true });
