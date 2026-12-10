/**
 * Share card: a vertical image (1080×1920, the size of WhatsApp status and stories)
 * with the business name, a few services, the public link and its QR. It is drawn in
 * the owner's browser (`components/dashboard/share-card/`); this file holds the data
 * shape and the pure layout helpers, so they can be tested without a canvas.
 */

import type { BusinessTheme } from "@/lib/themes";

/** Every format is drawn 1080 units wide; `scale` turns units into output pixels. */
export const CARD_W = 1080;
/** Height of the story format, the default. */
export const CARD_H = 1920;

export const CARD_FORMATS = ["story", "portrait", "square", "poster", "qr"] as const;
export type CardFormat = (typeof CARD_FORMATS)[number];

export const FORMAT_SPECS: Record<CardFormat, { height: number; scale: number }> = {
  // WhatsApp status and stories, 9:16.
  story: { height: CARD_H, scale: 1 },
  // Instagram and Facebook feed, 4:5.
  portrait: { height: 1350, scale: 1 },
  // Square post, 1:1.
  square: { height: 1080, scale: 1 },
  // A counter poster on US Letter ("carta", 8.5 × 11 in) at 200 dpi: 1700 × 2200 px.
  poster: { height: (CARD_W * 11) / 8.5, scale: 1700 / CARD_W },
  // The bare QR and link on white, for the owner's own flyers and ads.
  qr: { height: 1200, scale: 1.5 },
};

/** Output size in pixels of a format. */
export function formatPixels(format: CardFormat): { width: number; height: number } {
  const { height, scale } = FORMAT_SPECS[format];
  return { width: Math.round(CARD_W * scale), height: Math.round(height * scale) };
}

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
  /** First sentence of the business description, or null. */
  tagline: string | null;
  /** Weekly hours, already formatted, one line per distinct schedule ("Lun a Vie · 9:00 – 18:00"); empty hides the row. */
  hours: string[];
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

/**
 * The tagline under the name: the first sentence of the description, whitespace collapsed.
 * Long ones are shortened when drawn, so nothing is cut here.
 */
export function taglineOf(description: string | null | undefined): string | null {
  const text = (description ?? "").replace(/\s+/g, " ").trim();
  if (!text) return null;
  const end = text.search(/[.!?…](\s|$)/);
  const first = end >= 0 ? text.slice(0, end + 1) : text;
  return first.replace(/\.$/, "").trim() || null;
}

export interface HoursLabels {
  /** Short weekday names, Sunday first: ["Dom", "Lun", …]. */
  days: readonly string[];
  /** "a", as in "Lun a Vie". */
  through: string;
  /** "y", as in "Sáb y Dom" or "9:00 – 14:00 y 16:00 – 20:00". */
  and: string;
}

/** A day of the weekly schedule: 0 = Sunday … 6 = Saturday, local "HH:MM" ranges (empty = closed). */
export interface WeekDayHours {
  weekday: number;
  ranges: ReadonlyArray<{ start: string; end: string }>;
}

const MONDAY_FIRST = [1, 2, 3, 4, 5, 6, 0] as const;

const hourOf = (hhmm: string) => hhmm.slice(0, 5).replace(/^0(?=\d)/, "");

function joinList(items: string[], and: string): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} ${and} ${items.at(-1)}`;
}

/**
 * The weekly schedule in at most two short lines, grouping days that share the same hours:
 * "Lun a Sáb · 10:00 – 20:00", or "Lun a Vie · 9:00 – 18:00" + "Sáb · 9:00 – 14:00".
 * More than two different schedules is too much for the card: it returns [] and the
 * profile keeps the full table. Static on purpose: the image is forwarded for days, so
 * nothing like "open now" goes on it.
 */
export function summarizeHours(week: readonly WeekDayHours[], labels: HoursLabels): string[] {
  const byDay = new Map(week.map((d) => [d.weekday, d.ranges]));
  const groups = new Map<string, number[]>();
  for (const day of MONDAY_FIRST) {
    const ranges = [...(byDay.get(day) ?? [])].sort((a, b) => a.start.localeCompare(b.start));
    if (ranges.length === 0) continue;
    const key = joinList(
      ranges.map((r) => `${hourOf(r.start)} – ${hourOf(r.end)}`),
      labels.and,
    );
    groups.set(key, [...(groups.get(key) ?? []), day]);
  }
  if (groups.size === 0 || groups.size > 2) return [];
  return [...groups].map(([hours, days]) => {
    // Runs of consecutive days (Monday first): 3+ read "Lun a Vie", 2 are listed.
    const positions = days.map((d) => MONDAY_FIRST.indexOf(d as (typeof MONDAY_FIRST)[number]));
    const runs: number[][] = [];
    for (const pos of positions) {
      const last = runs.at(-1);
      if (last && pos === last.at(-1)! + 1) last.push(pos);
      else runs.push([pos]);
    }
    const name = (pos: number) => labels.days[MONDAY_FIRST[pos]!] ?? "";
    const parts = runs.flatMap((run) => (run.length >= 3 ? [`${name(run[0]!)} ${labels.through} ${name(run.at(-1)!)}`] : run.map(name)));
    return `${joinList(parts, labels.and)} · ${hours}`;
  });
}

/** `#rgb` / `#rrggbb` with an alpha, for canvas gradients (which would fade "transparent" through black). */
export function withAlpha(color: string, alpha: number): string {
  const hex = color.trim().replace(/^#/, "");
  const full = hex.length === 3 ? Array.from(hex, (c) => c + c).join("") : hex;
  if (!/^[0-9a-f]{6}$/i.test(full)) return color;
  const n = Number.parseInt(full, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

export interface CardLayoutInput {
  /** Px between the header (cover at its minimum, no tagline) and the call to action, after the minimum gaps. */
  available: number;
  /** Lines the tagline needs at most (0 = no tagline). */
  taglineLines: number;
  /** Fewest tagline lines to keep while making room for services (default 1; 0 lets it go). */
  minTaglineLines?: number;
  /** Height of one tagline line, and the gap above the tagline. */
  taglineLine: number;
  taglineGap: number;
  services: number;
  list: { chrome: number; row: number; more: number };
  /** Height of the single-service block. */
  featured: number;
  maxRows?: number;
}

export interface CardLayoutPlan {
  taglineLines: number;
  /** One service is drawn larger and centered. */
  featured: boolean;
  list: ServiceListPlan;
  servicesHeight: number;
  /** Space left over, for a taller cover and wider gaps. */
  extra: number;
}

/**
 * Who gets the vertical space. Every service up to `maxRows` comes first; to make room the
 * tagline gives up lines down to `minTaglineLines` (by default it keeps one: the business's
 * own words are part of its identity). If services still do not all fit, the option that
 * shows the most of them wins, keeping more tagline on a tie. Whatever is left becomes
 * `extra`, so few services mean a bigger cover instead of empty gaps.
 */
export function planCardLayout(input: CardLayoutInput): CardLayoutPlan {
  const maxRows = input.maxRows ?? 4;
  const want = Math.min(input.services, maxRows);
  const keep = Math.min(input.taglineLines, input.minTaglineLines ?? 1);
  const options: number[] = [];
  for (let lines = input.taglineLines; lines >= keep; lines--) options.push(lines);
  let best: CardLayoutPlan | null = null;
  for (const lines of options) {
    const room = input.available - (lines > 0 ? input.taglineGap + lines * input.taglineLine : 0);
    if (input.services === 1 && room >= input.featured) {
      return { taglineLines: lines, featured: true, list: { rows: 1, more: 0 }, servicesHeight: input.featured, extra: room - input.featured };
    }
    const list = input.services === 1 ? { rows: 0, more: 0 } : planServiceList(input.services, room, input.list, maxRows);
    const servicesHeight = list.rows > 0 ? input.list.chrome + list.rows * input.list.row + (list.more ? input.list.more : 0) : 0;
    const plan = { taglineLines: lines, featured: false, list, servicesHeight, extra: Math.max(0, room - servicesHeight) };
    if (list.rows === want) return plan;
    if (!best || list.rows > best.list.rows) best = plan;
  }
  return best!;
}
