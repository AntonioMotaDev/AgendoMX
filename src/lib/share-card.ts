/**
 * Share card: a vertical image (1080×1920, the size of WhatsApp status and stories)
 * with the business name, a few services, the public link and its QR. It is drawn in
 * the owner's browser (`components/dashboard/share-card/`); this file holds the data
 * shape and the pure layout helpers, so they can be tested without a canvas.
 */

import type { BusinessTheme } from "@/lib/themes";

export const CARD_W = 1080;
export const CARD_H = 1920;

export interface ShareCardService {
  name: string;
  /** Already formatted, e.g. "45 min". */
  detail: string;
  /** Already formatted, e.g. "$180" or "Desde $180"; null hides the price. */
  price: string | null;
}

/** Everything the card shows. Plain strings only: it is built on the server and sent to the browser. */
export interface ShareCardData {
  name: string;
  /** "Barbería · Puebla" */
  subtitle: string | null;
  initials: string;
  logoUrl: string | null;
  coverUrl: string | null;
  theme: BusinessTheme;
  services: ShareCardService[];
  /** Link as people type it: "agendomx.com/barberia-juan". */
  link: string;
  /** Full URL encoded in the QR. */
  url: string;
}

/** Width of `text` drawn at `size` px (canvas `measureText` in the browser, a fake in tests). */
export type Measure = (text: string, size: number) => number;

const ELLIPSIS = "…";

const CONNECTORS = new Set(["y", "e", "de", "del", "la", "las", "el", "los", "en", "&"]);

/** Up to two letters for the logo placeholder: "Barbería Don Juan" → "BD", "Barbería y Estética" → "BE". */
export function initialsOf(name: string): string {
  const all = name.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
  const meaningful = all.filter((w, i) => i === 0 || !CONNECTORS.has(w.toLocaleLowerCase("es-MX")));
  const words = meaningful.length > 0 ? meaningful : all;
  const letters = words.slice(0, 2).map((w) => Array.from(w.replace(/^[^\p{L}\p{N}]+/u, ""))[0] ?? "");
  return letters.join("").toLocaleUpperCase("es-MX") || "·";
}

/** "https://agendomx.com/barberia-juan" → "agendomx.com/barberia-juan". */
export function displayLink(url: string): string {
  try {
    const u = new URL(url);
    return `${u.host}${u.pathname === "/" ? "" : u.pathname}`;
  } catch {
    return url.replace(/^https?:\/\//, "");
  }
}

/** Shortens `text` with "…" until it fits. */
export function ellipsize(text: string, maxWidth: number, size: number, measure: Measure): string {
  if (measure(text, size) <= maxWidth) return text;
  const chars = Array.from(text);
  while (chars.length > 0 && measure(`${chars.join("").trimEnd()}${ELLIPSIS}`, size) > maxWidth) chars.pop();
  return `${chars.join("").trimEnd()}${ELLIPSIS}`;
}

/** Splits a word that is wider than a line into pieces that fit (long links, long names without spaces). */
function breakWord(word: string, maxWidth: number, size: number, measure: Measure): string[] {
  const pieces: string[] = [];
  let current = "";
  for (const ch of Array.from(word)) {
    if (current && measure(current + ch, size) > maxWidth) {
      pieces.push(current);
      current = ch;
    } else current += ch;
  }
  if (current) pieces.push(current);
  return pieces;
}

/**
 * Wraps `text` into at most `maxLines` lines no wider than `maxWidth`. Breaks at spaces;
 * a word wider than a line is split by characters. Text that does not fit ends with "…".
 */
export function wrapText(text: string, maxWidth: number, size: number, measure: Measure, maxLines: number): { lines: string[]; truncated: boolean } {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (measure(candidate, size) <= maxWidth) {
      current = candidate;
      continue;
    }
    if (current) lines.push(current);
    if (measure(word, size) <= maxWidth) current = word;
    else {
      const pieces = breakWord(word, maxWidth, size, measure);
      lines.push(...pieces.slice(0, -1));
      current = pieces.at(-1) ?? "";
    }
  }
  if (current) lines.push(current);
  if (lines.length <= maxLines) return { lines, truncated: false };
  const kept = lines.slice(0, maxLines);
  const rest = lines.slice(maxLines - 1).join(" ");
  kept[maxLines - 1] = ellipsize(rest, maxWidth, size, measure);
  return { lines: kept, truncated: true };
}

/** The largest of `sizes` (biggest first) at which `text` fits in `maxLines`; the smallest, shortened, if none does. */
export function fitText(text: string, maxWidth: number, sizes: readonly number[], measure: Measure, maxLines: number): { size: number; lines: string[] } {
  for (const size of sizes) {
    const wrapped = wrapText(text, maxWidth, size, measure, maxLines);
    if (!wrapped.truncated) return { size, lines: wrapped.lines };
  }
  const size = sizes[sizes.length - 1]!;
  return { size, lines: wrapText(text, maxWidth, size, measure, maxLines).lines };
}

/**
 * The link at the largest size that fits, in one line or, if needed, two lines split right
 * before the path ("agendomx.com" / "/barberia-juan"), never in the middle of the slug.
 */
export function fitLink(link: string, maxWidth: number, sizes: readonly number[], measure: Measure): { size: number; lines: string[] } {
  const cut = link.indexOf("/");
  const parts = cut > 0 ? [link.slice(0, cut), link.slice(cut)] : [link];
  // At each size, one line first; two big lines read better than one tiny line.
  for (const size of sizes) {
    if (measure(link, size) <= maxWidth) return { size, lines: [link] };
    if (parts.every((part) => measure(part, size) <= maxWidth)) return { size, lines: parts };
  }
  const size = sizes[sizes.length - 1]!;
  return { size, lines: parts.map((part) => ellipsize(part, maxWidth, size, measure)) };
}

export interface ServiceListPlan {
  /** Rows to draw, in order. */
  rows: number;
  /** Services left out ("+N servicios más"); 0 hides that line. */
  more: number;
}

/**
 * How many service rows fit in `available` px. When some are left out, one row's
 * space goes to the "+N más" line, so the count never claims more than is drawn.
 */
export function planServiceList(total: number, available: number, sizes: { chrome: number; row: number; more: number }, maxRows = 4): ServiceListPlan {
  if (total <= 0) return { rows: 0, more: 0 };
  const fit = (withMore: boolean) => Math.max(0, Math.floor((available - sizes.chrome - (withMore ? sizes.more : 0)) / sizes.row));
  const all = Math.min(total, maxRows, fit(false));
  if (all === total) return { rows: all, more: 0 };
  const rows = Math.min(total, maxRows, fit(true));
  return rows > 0 ? { rows, more: total - rows } : { rows: 0, more: 0 };
}
