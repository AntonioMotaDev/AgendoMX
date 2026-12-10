import { FORMAT_SPECS, formatPixels, type CardFormat, type ShareCardData } from "@/lib/share-card";
import { drawShareCard, type CardLabels, type CardPalette } from "./draw";

const TOKENS = ["bg", "surface", "text", "muted", "line", "primary", "onp", "accent", "soft", "cover"] as const;

/** Reads the theme's `--t-*` tokens from an element inside `[data-theme-biz]`. */
export function readPalette(el: Element): CardPalette {
  const style = getComputedStyle(el);
  const out = {} as Record<(typeof TOKENS)[number], string>;
  for (const token of TOKENS) out[token] = style.getPropertyValue(`--t-${token}`).trim() || "#000000";
  return out;
}

/** Same-origin `/media/…` images; a missing or broken one just leaves its placeholder. */
async function loadImage(src: string | null): Promise<HTMLImageElement | null> {
  if (!src) return null;
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  try {
    await img.decode();
    return img.naturalWidth > 0 ? img : null;
  } catch {
    return null;
  }
}

/** The page font (Plus Jakarta Sans via next/font), loaded in the weights the card uses. */
async function loadFont(): Promise<string> {
  const family = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
  if (document.fonts) {
    await Promise.all([500, 600, 700, 800].map((w) => document.fonts.load(`${w} 40px ${family}`).catch(() => [])));
  }
  return family;
}

/** Draws one format of the card and returns it as a PNG. */
export async function renderShareCard(data: ShareCardData, palette: CardPalette, labels: CardLabels, format: CardFormat): Promise<Blob> {
  const [family, logo, cover] = await Promise.all([loadFont(), loadImage(data.logoUrl), loadImage(data.coverUrl)]);
  const canvas = document.createElement("canvas");
  const size = formatPixels(format);
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas_unavailable");
  // Drawn in 1080-unit coordinates; print formats scale up for more pixels per inch.
  ctx.scale(FORMAT_SPECS[format].scale, FORMAT_SPECS[format].scale);
  drawShareCard(ctx, data, palette, labels, { logo, cover }, family, format);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("encode_failed"))), "image/png"));
}
