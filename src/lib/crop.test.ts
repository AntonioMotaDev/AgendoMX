import { describe, expect, it } from "vitest";
import { clampCrop, cropRect, cropSize, cropStyle, initialCrop, MAX_ZOOM, panCrop, zoomCrop } from "./crop";

const landscape = { width: 4000, height: 3000 };
const portrait = { width: 3000, height: 4000 };

describe("cropSize", () => {
  it("is the largest rectangle of the aspect that fits, divided by the zoom", () => {
    expect(cropSize(landscape, 1, 1)).toEqual({ width: 3000, height: 3000 });
    expect(cropSize(landscape, 2.5, 1)).toEqual({ width: 4000, height: 1600 });
    expect(cropSize(portrait, 2.5, 2)).toEqual({ width: 1500, height: 600 });
  });
});

describe("cropRect", () => {
  it("starts centered and zoomed out", () => {
    expect(cropRect(landscape, 1, initialCrop(landscape))).toEqual({ sx: 500, sy: 0, sw: 3000, sh: 3000 });
    expect(cropRect(portrait, 2.5, initialCrop(portrait))).toEqual({ sx: 0, sy: 1400, sw: 3000, sh: 1200 });
  });
  it("never leaves the photo, whatever the state says", () => {
    const rect = cropRect(landscape, 1, { cx: -999, cy: 99999, zoom: 2 });
    expect(rect).toEqual({ sx: 0, sy: 1500, sw: 1500, sh: 1500 });
  });
  it("keeps the zoom within its range", () => {
    expect(clampCrop(landscape, 1, { cx: 2000, cy: 1500, zoom: 50 }).zoom).toBe(MAX_ZOOM);
    expect(clampCrop(landscape, 1, { cx: 2000, cy: 1500, zoom: 0.1 }).zoom).toBe(1);
  });
});

describe("panCrop", () => {
  it("moves the crop opposite to the drag, scaled to the viewport", () => {
    // 3000 source px across a 300 px viewport: 10 source px per screen px.
    const moved = panCrop(landscape, 1, initialCrop(landscape), 20, 0, 300);
    expect(moved.cx).toBe(2000 - 200);
  });
  it("stops at the photo's edges", () => {
    const moved = panCrop(landscape, 1, initialCrop(landscape), 10_000, 10_000, 300);
    expect(cropRect(landscape, 1, moved)).toEqual({ sx: 0, sy: 0, sw: 3000, sh: 3000 });
  });
});

describe("zoomCrop", () => {
  it("zooms around the center by default", () => {
    const z = zoomCrop(landscape, 1, initialCrop(landscape), 2);
    expect(cropRect(landscape, 1, z)).toEqual({ sx: 1250, sy: 750, sw: 1500, sh: 1500 });
  });
  it("keeps the focus point still", () => {
    // Focus on the top-left corner of the crop: it stays the crop's top-left corner.
    const z = zoomCrop(landscape, 1, initialCrop(landscape), 2, 0, 0);
    expect(cropRect(landscape, 1, z)).toEqual({ sx: 500, sy: 0, sw: 1500, sh: 1500 });
  });
});

describe("cropStyle", () => {
  it("places the photo so the viewport shows exactly the crop", () => {
    const style = cropStyle(landscape, 1, initialCrop(landscape));
    // 4000 px photo, 3000 px crop: the photo is 133.33 % wide and shifted 500/3000 to the left.
    expect(style).toEqual({ left: "-16.6667%", top: "0.0000%", width: "133.3333%", height: "100.0000%" });
  });
  it("in a wider box shows the crop's vertical center, like object-fit: cover", () => {
    const photo = { width: 2500, height: 1000 }; // exactly 2.5:1: the crop is the whole photo
    const style = cropStyle(photo, 2.5, initialCrop(photo), 5);
    // Twice as wide as tall relative to the crop: the photo is 2 box heights tall, shifted up by half a box.
    expect(style).toEqual({ left: "0.0000%", top: "-50.0000%", width: "100.0000%", height: "200.0000%" });
  });
});
