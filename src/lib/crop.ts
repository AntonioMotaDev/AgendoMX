/**
 * Geometry of the image crop editor. Pure, no DOM.
 *
 * The state is resolution independent: the crop's center in source pixels plus a
 * zoom factor (1 = the largest crop of the target aspect that fits the photo). The
 * editor renders it with percentages, so a resized viewport never moves the crop.
 */
import type { ImageKind } from "./images";

/**
 * Aspect ratio (width / height) of what the site shows. Logo: square (drawn as a circle).
 * Cover: the phone profile header, where almost every visitor sees it.
 */
export const CROP_ASPECT: Record<ImageKind, number> = { logo: 1, cover: 2.5 };
/** Desktop shows a wider band of the cover (about 4.5:1, centered). The editor marks it as a guide. */
export const COVER_DESKTOP_ASPECT = 4.5;

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;

export interface Size {
  width: number;
  height: number;
}

export interface CropState {
  /** Center of the crop, in source pixels. */
  cx: number;
  cy: number;
  zoom: number;
}

export interface CropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Crop size in source pixels at a zoom level. */
export function cropSize(image: Size, aspect: number, zoom: number): Size {
  const width = Math.min(image.width, image.height * aspect) / zoom;
  return { width, height: width / aspect };
}

/** Keeps the zoom in range and the crop inside the photo. */
export function clampCrop(image: Size, aspect: number, state: CropState): CropState {
  const zoom = clamp(state.zoom, MIN_ZOOM, MAX_ZOOM);
  const size = cropSize(image, aspect, zoom);
  return {
    zoom,
    cx: clamp(state.cx, size.width / 2, image.width - size.width / 2),
    cy: clamp(state.cy, size.height / 2, image.height - size.height / 2),
  };
}

/** Starting point: the whole photo's center, zoomed out as far as the aspect allows. */
export function initialCrop(image: Size): CropState {
  return { cx: image.width / 2, cy: image.height / 2, zoom: MIN_ZOOM };
}

/** The source rectangle to draw. Whole pixels, always inside the photo. */
export function cropRect(image: Size, aspect: number, state: CropState): CropRect {
  const s = clampCrop(image, aspect, state);
  const size = cropSize(image, aspect, s.zoom);
  const sw = Math.max(1, Math.min(image.width, Math.round(size.width)));
  const sh = Math.max(1, Math.min(image.height, Math.round(size.height)));
  const sx = clamp(Math.round(s.cx - size.width / 2), 0, image.width - sw);
  const sy = clamp(Math.round(s.cy - size.height / 2), 0, image.height - sh);
  return { sx, sy, sw, sh };
}

/**
 * Drags the photo by (dx, dy) screen pixels inside a viewport `viewWidth` pixels wide.
 * Dragging right shows more of the left side, like moving a photo under a frame.
 */
export function panCrop(image: Size, aspect: number, state: CropState, dx: number, dy: number, viewWidth: number): CropState {
  if (viewWidth <= 0) return state;
  const perPixel = cropSize(image, aspect, state.zoom).width / viewWidth;
  return clampCrop(image, aspect, { ...state, cx: state.cx - dx * perPixel, cy: state.cy - dy * perPixel });
}

/**
 * Changes the zoom keeping the point under (fx, fy) still — fractions of the viewport,
 * 0.5/0.5 being its center (slider), or where the fingers or the mouse are.
 */
export function zoomCrop(image: Size, aspect: number, state: CropState, zoom: number, fx = 0.5, fy = 0.5): CropState {
  const before = cropSize(image, aspect, state.zoom);
  const nextZoom = clamp(zoom, MIN_ZOOM, MAX_ZOOM);
  const after = cropSize(image, aspect, nextZoom);
  const focusX = state.cx - before.width / 2 + fx * before.width;
  const focusY = state.cy - before.height / 2 + fy * before.height;
  return clampCrop(image, aspect, {
    zoom: nextZoom,
    cx: focusX - fx * after.width + after.width / 2,
    cy: focusY - fy * after.height + after.height / 2,
  });
}

/**
 * CSS box (percentages of the viewport) that places the photo so the viewport shows exactly the crop.
 * With a wider `boxAspect` (the desktop cover) the crop fills the box's width and its vertical
 * center shows, like `object-fit: cover` does on the site.
 */
export function cropStyle(image: Size, aspect: number, state: CropState, boxAspect = aspect): { left: string; top: string; width: string; height: string } {
  const s = clampCrop(image, aspect, state);
  const size = cropSize(image, aspect, s.zoom);
  const k = Math.max(1, boxAspect / aspect); // how many box heights the crop is tall
  const pct = (n: number) => `${(n * 100).toFixed(4)}%`;
  return {
    left: pct(-(s.cx - size.width / 2) / size.width),
    top: pct((-(s.cy - size.height / 2) / size.height) * k - (k - 1) / 2),
    width: pct(image.width / size.width),
    height: pct((image.height / size.height) * k),
  };
}
