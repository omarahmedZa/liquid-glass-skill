import test from "node:test";
import assert from "node:assert/strict";
import {
  buildFilterMarkup,
  computeDisplacementField,
  roundedRectSDF,
} from "./lens.js";

test("roundedRectSDF is negative inside, positive outside, zero on the edge", () => {
  assert.ok(roundedRectSDF(100, 50, 200, 100, 20) < 0);
  assert.ok(roundedRectSDF(-10, 50, 200, 100, 20) > 0);
  assert.ok(Math.abs(roundedRectSDF(100, 0, 200, 100, 20)) < 1e-9);
});

test("computeDisplacementField preserves aspect ratio and the requested displacement", () => {
  const field = computeDisplacementField({
    width: 200,
    height: 100,
    radius: 20,
    bevel: 24,
    maxDisplacement: 18,
    mapSize: 100,
  });
  assert.equal(field.width, 100);
  assert.equal(field.height, 50);
  assert.equal(field.data.length, 100 * 50 * 4);
  assert.equal(field.maxDisplacement, 18);
});

test("computeDisplacementField is neutral in the center and displaces the rim", () => {
  const field = computeDisplacementField({
    width: 200,
    height: 100,
    radius: 20,
    bevel: 24,
    maxDisplacement: 18,
    mapSize: 100,
  });
  const center = (25 * field.width + 50) * 4;
  assert.ok(Math.abs(field.data[center] - 128) <= 2);
  assert.ok(Math.abs(field.data[center + 1] - 128) <= 2);
  assert.equal(field.data[center + 3], 255);

  let displaced = false;
  for (let i = 0; i < field.data.length; i += 4) {
    if (Math.abs(field.data[i] - 128) > 4 || Math.abs(field.data[i + 1] - 128) > 4) {
      displaced = true;
      break;
    }
  }
  assert.ok(displaced, "expected at least one rim pixel to be displaced");
});

test("buildFilterMarkup emits a usable SVG filter", () => {
  const markup = buildFilterMarkup("lg-test", "data:image/png;base64,abc", 36);
  for (const fragment of [
    '<filter id="lg-test"',
    "feImage",
    "feDisplacementMap",
    'scale="36"',
    'xChannelSelector="R"',
    'yChannelSelector="G"',
    'color-interpolation-filters="sRGB"',
  ]) {
    assert.ok(markup.includes(fragment), `missing fragment: ${fragment}`);
  }
});

test("computeDisplacementField rejects invalid dimensions", () => {
  assert.throws(
    () => computeDisplacementField({ width: 0, height: 100, radius: 20 }),
    RangeError,
  );
  assert.throws(
    () => computeDisplacementField({ width: 100, height: -1, radius: 20 }),
    RangeError,
  );
});
