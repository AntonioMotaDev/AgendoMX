import { encode } from "uqr";
import { COVER_ART_H, COVER_ART_W, coverBars } from "@/components/public/cover-art";
import { CARD_W, ellipsize, FORMAT_SPECS, fitLink, fitText, planCardLayout, withAlpha, type CardFormat, type Measure, type ShareCardData } from "@/lib/share-card";
import { CARD_STYLES, type CardStyle, type CoverEdge } from "./styles";

/** Theme colors, read from the `--t-*` tokens so the card always matches globals.css. */
export interface CardPalette {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  line: string;
  primary: string;
  onp: string;
  accent: string;
  soft: string;
  cover: string;
}

export interface CardLabels {
  services: string;
  /** Poster: big call to action above the QR, and how to use it. */
  posterTitle: string;
  posterHint: string;
  service: string;
  more: (n: number) => string;
  ctaTitle: string;
  ctaHint: string;
  /** "Agenda en línea con", followed by the brand name. */
  footer: string;
  brand: string;
}

export interface CardAssets {
  logo: HTMLImageElement | null;
  cover: HTMLImageElement | null;
}

/*
 * Story, portrait and square share one composition, top to bottom: cover that fades into the page, logo over the fade, name with
 * an accent rule, category · city, tagline, hours, services, call to action, signature.
 * The header and the call to action are fixed; `planCardLayout` decides what the services
 * get and turns any leftover into a taller cover and wider gaps, so a business with one
 * service gets a bold card instead of an empty one. `STACKS` sizes it per format. The poster
 * reuses the header and gives the rest to a big QR; the bare QR format has no theme at all.
 */
const PAD = 72;
const INNER = CARD_W - PAD * 2;
const LOGO_D = 216;
const LOGO_RING = 10;
/** The logo's center sits this far above the bottom of the cover, inside the fade. */
const LOGO_LIFT = 52;
const RULE_GAP = 22;
/** Height every rule style takes, so the layout does not depend on the theme. */
const RULE_H = 16;
const SUBTITLE = { gap: 26, size: 36, h: 46 } as const;
const TAGLINE = { gap: 26, size: 40, line: 52 } as const;
const HOURS = { gap: 22, size: 31, line: 42, icon: 30 } as const;
const GAP_MIN = 48;
const LIST = { header: 28, headerGap: 22, row: 96, more: 52 } as const;
const FEATURED = { header: 28, headerGap: 26, name: 56, gap: 14, detail: 36 } as const;
const FEATURED_H = FEATURED.header + FEATURED.headerGap + Math.round(FEATURED.name * 1.12) + FEATURED.gap + Math.round(FEATURED.detail * 1.2);

/** The AgendoMX isotipo (public/brand/isotipo.svg), 640×640 viewBox. */
const ISOTIPO_ARC = "M55 330 C55 177 169 57 315 57 C466 57 585 177 585 330 L585 583 H405 V330 C405 272 367 237 315 237 C263 237 235 276 235 330 Z";
const BRAND_COLOR = "#D76C52";

const nameLine = (size: number) => Math.round(size * 1.1);

function drawImageCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
}

/** Rises of the shaped edges, measured from the cover's lowest point (`h`). */
const ARCH_RISE = 120;
const WAVE_RISE = 90;
const SLANT_RISE = 150;

/** The area the cover fills, with its themed bottom edge; `h` is its lowest point. */
function coverShape(edge: CoverEdge, h: number): Path2D {
  const path = new Path2D();
  path.moveTo(0, 0);
  path.lineTo(CARD_W, 0);
  switch (edge) {
    case "arch":
      path.lineTo(CARD_W, h - ARCH_RISE);
      path.quadraticCurveTo(CARD_W / 2, h + ARCH_RISE, 0, h - ARCH_RISE);
      break;
    case "wave":
      path.lineTo(CARD_W, h - WAVE_RISE);
      path.bezierCurveTo(CARD_W * 0.68, h + 50, CARD_W * 0.36, h - 150, 0, h - 24);
      break;
    case "slant":
      path.lineTo(CARD_W, h - SLANT_RISE);
      path.lineTo(0, h);
      break;
    default:
      path.lineTo(CARD_W, h);
      path.lineTo(0, h);
  }
  path.closePath();
  return path;
}

function drawCover(ctx: CanvasRenderingContext2D, data: ShareCardData, p: CardPalette, cover: HTMLImageElement | null, h: number, edge: CoverEdge) {
  ctx.save();
  ctx.clip(coverShape(edge, h));
  drawCoverFill(ctx, data, p, cover, h);
  ctx.restore();
  if (edge === "fade") {
    // Fade the bottom of the cover into the page, so photo and card read as one piece.
    const from = Math.round(h * 0.42);
    const fade = ctx.createLinearGradient(0, from, 0, h);
    fade.addColorStop(0, withAlpha(p.bg, 0));
    fade.addColorStop(0.55, withAlpha(p.bg, 0.72));
    fade.addColorStop(1, withAlpha(p.bg, 1));
    ctx.fillStyle = fade;
    ctx.fillRect(0, from, CARD_W, h - from + 1);
  } else if (edge === "line") {
    ctx.fillStyle = p.accent;
    ctx.fillRect(0, h - 6, CARD_W, 6);
  } else if (edge === "slant") {
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(-10, h + 2);
    ctx.lineTo(CARD_W + 10, h - SLANT_RISE - 2);
    ctx.stroke();
  }
}

function drawCoverFill(ctx: CanvasRenderingContext2D, data: ShareCardData, p: CardPalette, cover: HTMLImageElement | null, h: number) {
  if (cover) drawImageCover(ctx, cover, 0, 0, CARD_W, h);
  else {
    // The profile's "time blocks" pattern at its own scale, repeated (every other copy
    // mirrored) instead of blown up, so a tall cover keeps the same fine texture.
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, CARD_W, h);
    ctx.clip();
    ctx.fillStyle = p.cover;
    ctx.fillRect(0, 0, CARD_W, h);
    const scale = CARD_W / COVER_ART_W;
    const tileH = COVER_ART_H * scale;
    const tone = { a: p.accent, p: p.primary, s: p.soft } as const;
    const bars = coverBars(data.theme);
    for (let i = 0; i * tileH < h; i++) {
      ctx.save();
      ctx.translate(i % 2 ? CARD_W : 0, i * tileH);
      ctx.scale(i % 2 ? -scale : scale, scale);
      for (const b of bars) {
        ctx.globalAlpha = b.opacity;
        ctx.fillStyle = tone[b.tone];
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, 16, 8);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }
}

/** Square of side `2 * r` centered on (cx, cy), with corners `radius` × its side (0.5 = circle). */
function logoShape(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, radius: number) {
  ctx.beginPath();
  ctx.roundRect(cx - r, cy - r, r * 2, r * 2, Math.min(r, r * 2 * radius));
}

function drawLogo(ctx: CanvasRenderingContext2D, data: ShareCardData, p: CardPalette, logo: HTMLImageElement | null, cx: number, cy: number, radius: number, font: (w: number, s: number) => string) {
  const r = LOGO_D / 2;
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.22)";
  ctx.shadowBlur = 48;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = p.bg;
  // The ring keeps the logo's shape, with corners grown by the ring's width.
  ctx.beginPath();
  ctx.roundRect(cx - r - LOGO_RING, cy - r - LOGO_RING, (r + LOGO_RING) * 2, (r + LOGO_RING) * 2, Math.min(r + LOGO_RING, r * 2 * radius + LOGO_RING));
  ctx.fill();
  ctx.restore();
  ctx.save();
  logoShape(ctx, cx, cy, r, radius);
  ctx.clip();
  if (logo) {
    ctx.fillStyle = "#ffffff"; // transparent PNG logos sit on white, as on the profile.
    ctx.fillRect(cx - r, cy - r, LOGO_D, LOGO_D);
    drawImageCover(ctx, logo, cx - r, cy - r, LOGO_D, LOGO_D);
  } else {
    ctx.fillStyle = p.primary;
    ctx.fillRect(cx - r, cy - r, LOGO_D, LOGO_D);
    ctx.fillStyle = p.onp;
    ctx.font = font(800, 88);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(data.initials, cx, cy + 4);
  }
  ctx.restore();
}

function drawQr(ctx: CanvasRenderingContext2D, url: string, x: number, y: number, size: number, radius: number) {
  // Dark on white with a quiet zone, whatever the theme: it has to scan from a screen.
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, radius);
  ctx.fill();
  const quiet = 24;
  const { data } = encode(url, { ecc: "M", border: 0 });
  const n = data.length;
  const m = (size - quiet * 2) / n;
  ctx.fillStyle = "#1c1c1a";
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      if (!data[row]![col]) continue;
      // Rounded edges per module avoid hairline seams between neighbours.
      const x0 = Math.round(x + quiet + col * m);
      const y0 = Math.round(y + quiet + row * m);
      ctx.fillRect(x0, y0, Math.round(x + quiet + (col + 1) * m) - x0, Math.round(y + quiet + (row + 1) * m) - y0);
    }
  }
}

/** Small clock for the hours line, in the current fill/stroke color. */
function drawClock(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  const r = size / 2 - 2;
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.moveTo(cx, cy - r * 0.55);
  ctx.lineTo(cx, cy);
  ctx.lineTo(cx + r * 0.45, cy + r * 0.3);
  ctx.stroke();
}

/** Section label: a short accent bar and spaced capitals. Returns the label's width. */
function drawLabel(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, align: CanvasTextAlign, p: CardPalette, font: (w: number, s: number) => string) {
  const label = text.toLocaleUpperCase("es-MX");
  ctx.font = font(800, 26);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "4px";
  const w = ctx.measureText(label).width;
  const bar = 36;
  const gap = 16;
  const total = bar + gap + w;
  const x0 = align === "center" ? x - total / 2 : x;
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.roundRect(x0, y + 10, bar, 6, 3);
  ctx.fill();
  ctx.fillStyle = p.muted;
  ctx.textAlign = "left";
  ctx.fillText(label, x0 + bar + gap, y);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
}


type Font = (weight: number, size: number) => string;
type MeasureAt = (weight: number) => Measure;

interface StackSpec {
  coverMin: number;
  coverMax: number;
  ctaH: number;
  /** Distance from the bottom edge to the bottom of the call to action, and to the signature's center. */
  ctaBottom: number;
  footerY: number;
  /** 0 = no services at all (the square has no room for them). */
  maxRows: number;
  hours: boolean;
  taglineLines: number;
  /** Whether the tagline may disappear to make room for services. */
  dropTagline: boolean;
  nameSizes: readonly number[];
}

const STACKS: Record<"story" | "portrait" | "square", StackSpec> = {
  story: { coverMin: 360, coverMax: 660, ctaH: 320, ctaBottom: 150, footerY: 76, maxRows: 4, hours: true, taglineLines: 2, dropTagline: false, nameSizes: [96, 84, 72, 60] },
  // 4:5 is short: services win over the tagline, and there is no hours line.
  portrait: { coverMin: 220, coverMax: 420, ctaH: 280, ctaBottom: 96, footerY: 48, maxRows: 3, hours: false, taglineLines: 1, dropTagline: true, nameSizes: [88, 76, 64, 56] },
  // 1:1 only has room for who the business is and how to book.
  square: { coverMin: 250, coverMax: 330, ctaH: 290, ctaBottom: 92, footerY: 46, maxRows: 0, hours: false, taglineLines: 1, dropTagline: false, nameSizes: [84, 72, 60, 52] },
};

/** What the header shows, measured before drawing so the layout can be planned. */
interface Header {
  name: { size: number; lines: string[] };
  tagline: string[];
  hours: string[];
}

/** Height of the header below the cover's lowest point. */
function headerHeight(h: Header, subtitle: boolean): number {
  return (
    LOGO_D / 2 +
    LOGO_RING -
    LOGO_LIFT +
    40 +
    h.name.lines.length * nameLine(h.name.size) +
    RULE_GAP +
    RULE_H +
    (subtitle ? SUBTITLE.gap + SUBTITLE.h : 0) +
    (h.tagline.length ? TAGLINE.gap + h.tagline.length * TAGLINE.line : 0) +
    (h.hours.length ? HOURS.gap + h.hours.length * HOURS.line : 0)
  );
}

/** Cover, logo, name, rule, subtitle, tagline and hours. Returns the y where it ends. */
function drawHeader(ctx: CanvasRenderingContext2D, data: ShareCardData, p: CardPalette, assets: CardAssets, style: CardStyle, coverH: number, h: Header, font: Font, measureAt: MeasureAt): number {
  const centered = style.align === "center";
  const cx = CARD_W / 2;
  const ax = centered ? cx : PAD;
  const align: CanvasTextAlign = centered ? "center" : "left";

  drawCover(ctx, data, p, assets.cover, coverH, style.edge);
  const logoY = coverH - LOGO_LIFT;
  drawLogo(ctx, data, p, assets.logo, centered ? cx : PAD + LOGO_RING + LOGO_D / 2, logoY, style.logoRadius, font);

  ctx.textAlign = align;
  ctx.textBaseline = "top";
  let y = logoY + LOGO_D / 2 + LOGO_RING + 40;
  ctx.fillStyle = p.text;
  ctx.font = font(800, h.name.size);
  for (const line of h.name.lines) {
    ctx.fillText(line, ax, y);
    y += nameLine(h.name.size);
  }
  y += RULE_GAP;
  ctx.fillStyle = p.accent;
  ctx.beginPath();
  if (style.rule.kind === "dots") {
    const step = 26;
    const x0 = centered ? cx - step : PAD + 7;
    for (let i = 0; i < 3; i++) {
      ctx.moveTo(x0 + i * step + 7, y + RULE_H / 2);
      ctx.arc(x0 + i * step, y + RULE_H / 2, 7, 0, Math.PI * 2);
    }
  } else {
    const { w, h: rh } = style.rule;
    ctx.roundRect(centered ? cx - w / 2 : PAD, y + (RULE_H - rh) / 2, w, rh, Math.min(rh / 2, 4));
  }
  ctx.fill();
  y += RULE_H;
  if (data.subtitle) {
    y += SUBTITLE.gap;
    ctx.textAlign = align;
    ctx.fillStyle = p.muted;
    ctx.font = font(600, SUBTITLE.size);
    ctx.fillText(ellipsize(data.subtitle, INNER, SUBTITLE.size, measureAt(600)), ax, y);
    y += SUBTITLE.h;
  }
  if (h.tagline.length) {
    y += TAGLINE.gap;
    ctx.textAlign = align;
    ctx.fillStyle = p.text;
    ctx.font = font(500, TAGLINE.size);
    for (const line of h.tagline) {
      ctx.fillText(line, ax, y);
      y += TAGLINE.line;
    }
  }
  if (h.hours.length) {
    y += HOURS.gap;
    h.hours.forEach((raw, i) => {
      const iconW = i === 0 ? HOURS.icon + 14 : 0;
      const text = ellipsize(raw, INNER - HOURS.icon - 14, HOURS.size, measureAt(600));
      const w = measureAt(600)(text, HOURS.size) + iconW;
      // Flush left, the second line starts under the first one's text, not under the clock.
      const x0 = centered ? cx - w / 2 : PAD + (i === 0 ? 0 : HOURS.icon + 14);
      ctx.fillStyle = p.muted;
      ctx.strokeStyle = p.muted;
      if (i === 0) drawClock(ctx, x0 + HOURS.icon / 2, y + HOURS.size / 2 + 2, HOURS.icon);
      ctx.textAlign = "left";
      ctx.font = font(600, HOURS.size);
      ctx.fillText(text, x0 + iconW, y);
      y += HOURS.line;
    });
  }
  return y;
}

/** The link in a pill: one line if it fits at any size, split before the path only as a last resort. */
function fitPill(link: string, maxW: number, sizes: readonly number[], measure: Measure, padX: number): { size: number; lines: string[] } {
  const oneLine = sizes.find((size) => measure(link, size) <= maxW - padX * 2);
  return oneLine ? { size: oneLine, lines: [link] } : fitLink(link, maxW - padX * 2, sizes.slice(-4), measure);
}

/** Draws a link pill at (x, y); `x` is its left edge, or its center when `center` is set. Returns its height. */
function drawPill(ctx: CanvasRenderingContext2D, link: { size: number; lines: string[] }, x: number, y: number, fill: string, ink: string, radius: number, font: Font, measureAt: MeasureAt, center = false): number {
  const pad = { x: 26, y: 16 };
  const lh = Math.round(link.size * 1.2);
  const h = link.lines.length * lh + pad.y * 2;
  const w = Math.max(...link.lines.map((l) => measureAt(800)(l, link.size))) + pad.x * 2;
  const left = center ? x - w / 2 : x;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(left, y, w, h, Math.min(h / 2, 30, radius));
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.font = font(800, link.size);
  ctx.textAlign = "left";
  let ly = y + pad.y + Math.round((lh - link.size) / 2);
  for (const line of link.lines) {
    ctx.fillText(line, left + pad.x, ly);
    ly += lh;
  }
  return h;
}

/** "Agenda en línea con AgendoMX" with the isotipo, centered on `y`. */
function drawSignature(ctx: CanvasRenderingContext2D, labels: CardLabels, p: CardPalette, y: number, font: Font, measureAt: MeasureAt) {
  const lead = `${labels.footer} `;
  const leadW = measureAt(600)(lead, 28);
  const brandW = measureAt(800)(labels.brand, 28);
  const icon = 36;
  const fx = CARD_W / 2 - (icon + 14 + leadW + brandW) / 2;
  ctx.save();
  ctx.translate(fx, y - icon / 2);
  ctx.scale(icon / 640, icon / 640);
  ctx.fillStyle = BRAND_COLOR;
  ctx.fill(new Path2D(ISOTIPO_ARC));
  ctx.beginPath();
  ctx.arc(145, 493, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = p.muted;
  ctx.font = font(600, 28);
  ctx.fillText(lead, fx + icon + 14, y + 2);
  ctx.fillStyle = p.text;
  ctx.font = font(800, 28);
  ctx.fillText(labels.brand, fx + icon + 14 + leadW, y + 2);
  ctx.textBaseline = "top";
}

function drawStack(ctx: CanvasRenderingContext2D, data: ShareCardData, p: CardPalette, labels: CardLabels, assets: CardAssets, style: CardStyle, spec: StackSpec, height: number, font: Font, measureAt: MeasureAt) {
  const centered = style.align === "center";
  const cx = CARD_W / 2;
  const ax = centered ? cx : PAD;
  const align: CanvasTextAlign = centered ? "center" : "left";

  // Measure the header first: its height decides how much room the rest gets.
  const name = fitText(data.name, INNER, spec.nameSizes, measureAt(800), 2);
  const taglineW = centered ? INNER - 40 : INNER;
  const tagline = data.tagline ? fitText(data.tagline, taglineW, [TAGLINE.size], measureAt(500), spec.taglineLines) : null;
  const hours = spec.hours ? data.hours.slice(0, 2) : [];
  const services = spec.maxRows > 0 ? data.services.length : 0;
  const ctaTop = height - spec.ctaBottom - spec.ctaH;
  const plan = planCardLayout({
    available: ctaTop - GAP_MIN * 2 - spec.coverMin - headerHeight({ name, tagline: [], hours }, !!data.subtitle),
    taglineLines: tagline?.lines.length ?? 0,
    taglineLine: TAGLINE.line,
    taglineGap: TAGLINE.gap,
    minTaglineLines: spec.dropTagline ? 0 : 1,
    services,
    list: { chrome: LIST.header + LIST.headerGap, row: LIST.row, more: LIST.more },
    featured: FEATURED_H,
    maxRows: spec.maxRows,
  });
  const taglineLines =
    tagline && plan.taglineLines > 0 ? (plan.taglineLines < tagline.lines.length ? fitText(data.tagline!, taglineW, [TAGLINE.size], measureAt(500), plan.taglineLines).lines : tagline.lines) : [];
  // Leftover space: most of it to the cover (the most striking part), the rest to the gaps.
  // Without services there is nothing to space out: the cover takes almost all of it.
  const coverMax = plan.servicesHeight > 0 ? spec.coverMax : spec.coverMax + 260;
  const coverH = spec.coverMin + Math.min(coverMax - spec.coverMin, Math.round(plan.extra * (plan.servicesHeight > 0 ? 0.65 : 0.9)));
  // The call to action is pinned, so only the gap above the services needs setting: half of what is left.
  const gap = GAP_MIN + Math.round((plan.extra - (coverH - spec.coverMin)) / 2);

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, CARD_W, height);
  let y = drawHeader(ctx, data, p, assets, style, coverH, { name, tagline: taglineLines, hours }, font, measureAt);

  // Services.
  y += gap;
  const left = PAD + 8;
  const right = PAD + INNER - 8;
  if (plan.featured) {
    const s = data.services[0]!;
    drawLabel(ctx, labels.service, ax, y, align, p, font);
    y += FEATURED.header + FEATURED.headerGap;
    ctx.textAlign = align;
    ctx.fillStyle = p.text;
    ctx.font = font(800, FEATURED.name);
    ctx.fillText(ellipsize(s.name, INNER, FEATURED.name, measureAt(800)), ax, y);
    y += Math.round(FEATURED.name * 1.12) + FEATURED.gap;
    ctx.fillStyle = p.muted;
    ctx.font = font(600, FEATURED.detail);
    ctx.fillText(ellipsize([s.detail, s.price].filter(Boolean).join("  ·  "), INNER, FEATURED.detail, measureAt(600)), ax, y);
  } else if (plan.list.rows > 0) {
    drawLabel(ctx, labels.services, left, y, "left", p, font);
    let ry = y + LIST.header + LIST.headerGap;
    data.services.slice(0, plan.list.rows).forEach((s) => {
      ctx.fillStyle = p.line;
      ctx.fillRect(left, ry, right - left, 2);
      const priceW = s.price ? measureAt(800)(s.price, 40) : 0;
      const textW = right - left - (priceW ? priceW + 32 : 0);
      ctx.textAlign = "left";
      ctx.fillStyle = p.text;
      ctx.font = font(700, 40);
      ctx.fillText(ellipsize(s.name, textW, 40, measureAt(700)), left, ry + 16);
      ctx.fillStyle = p.muted;
      ctx.font = font(600, 30);
      ctx.fillText(ellipsize(s.detail, textW, 30, measureAt(600)), left, ry + 60);
      if (s.price) {
        ctx.textAlign = "right";
        ctx.fillStyle = p.text;
        ctx.font = font(800, 40);
        ctx.fillText(s.price, right, ry + 30);
      }
      ry += LIST.row;
    });
    if (plan.list.more) {
      ctx.fillStyle = p.line;
      ctx.fillRect(left, ry, right - left, 2);
      ctx.textAlign = "left";
      ctx.fillStyle = p.muted;
      ctx.font = font(700, 30);
      ctx.fillText(labels.more(plan.list.more), left, ry + 16);
    }
  }

  // Call to action: QR on the left; title, hint and the link in a pill on the right.
  ctx.fillStyle = p.primary;
  ctx.beginPath();
  ctx.roundRect(PAD, ctaTop, INNER, spec.ctaH, style.ctaRadius);
  ctx.fill();
  const qrInset = 36;
  const qrSize = spec.ctaH - qrInset * 2;
  drawQr(ctx, data.url, PAD + qrInset, ctaTop + qrInset, qrSize, Math.min(28, Math.max(12, style.ctaRadius - 16)));

  const sepX = PAD + qrInset + qrSize + 36;
  ctx.fillStyle = withAlpha(p.onp, 0.28);
  ctx.fillRect(sepX, ctaTop + 64, 3, spec.ctaH - 128);

  const tx = sepX + 3 + 36;
  const tw = PAD + INNER - 36 - tx;
  const title = fitText(labels.ctaTitle, tw, [58, 50, 44], measureAt(800), 2);
  const hint = fitText(labels.ctaHint, tw, [30, 26], measureAt(600), 2);
  const link = fitPill(data.link, tw, [34, 31, 28, 26, 24, 22], measureAt(800), 26);
  const lh = (size: number) => Math.round(size * 1.2);
  const pillH = link.lines.length * lh(link.size) + 32;
  const blockH = title.lines.length * lh(title.size) + 12 + hint.lines.length * lh(hint.size) + 22 + pillH;
  let ty = ctaTop + Math.round((spec.ctaH - blockH) / 2);
  ctx.textAlign = "left";
  ctx.fillStyle = p.onp;
  ctx.font = font(800, title.size);
  for (const line of title.lines) {
    ctx.fillText(line, tx, ty);
    ty += lh(title.size);
  }
  ty += 12;
  ctx.font = font(600, hint.size);
  for (const line of hint.lines) {
    ctx.fillText(line, tx, ty);
    ty += lh(hint.size);
  }
  ty += 22;
  drawPill(ctx, link, tx, ty, p.onp, p.primary, style.ctaRadius, font, measureAt);

  drawSignature(ctx, labels, p, height - spec.footerY, font, measureAt);
}

/**
 * Counter poster: the business header on top and, below, the biggest QR that fits, with a
 * call to action and the link. Always centered: it is read from a distance.
 */
function drawPoster(ctx: CanvasRenderingContext2D, data: ShareCardData, p: CardPalette, labels: CardLabels, assets: CardAssets, style: CardStyle, height: number, font: Font, measureAt: MeasureAt) {
  const cx = CARD_W / 2;
  // A short header: the poster is about the QR.
  const header: Header = { name: fitText(data.name, INNER, [92, 80, 68, 60], measureAt(800), 2), tagline: [], hours: [] };
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, CARD_W, height);
  let y = drawHeader(ctx, data, p, assets, { ...style, align: "center" }, 210, header, font, measureAt);

  const footerY = height - 52;
  const title = fitText(labels.posterTitle, INNER, [76, 68, 60], measureAt(800), 1);
  const hint = fitText(labels.posterHint, INNER, [34, 30], measureAt(600), 2);
  const link = fitPill(data.link, INNER, [44, 40, 36, 32, 28], measureAt(800), 26);
  const pillH = link.lines.length * Math.round(link.size * 1.2) + 32;
  y += 44;
  ctx.textAlign = "center";
  ctx.fillStyle = p.text;
  ctx.font = font(800, title.size);
  ctx.fillText(title.lines[0]!, cx, y);
  y += Math.round(title.size * 1.15) + 10;
  ctx.fillStyle = p.muted;
  ctx.font = font(600, hint.size);
  for (const line of hint.lines) {
    ctx.fillText(line, cx, y);
    y += Math.round(hint.size * 1.25);
  }
  y += 30;
  // The QR takes whatever is left above the link and the signature.
  const qr = Math.max(240, Math.min(560, footerY - 56 - pillH - 34 - y));
  ctx.fillStyle = p.line;
  ctx.beginPath();
  ctx.roundRect(cx - qr / 2 - 3, y - 3, qr + 6, qr + 6, 31);
  ctx.fill();
  drawQr(ctx, data.url, cx - qr / 2, y, qr, 28);
  y += qr + 34;
  drawPill(ctx, link, cx, y, p.primary, p.onp, style.ctaRadius, font, measureAt, true);
  drawSignature(ctx, labels, p, footerY, font, measureAt);
}

/** Just the QR and the link, dark on white: no theme, for the owner's own designs. */
function drawQrOnly(ctx: CanvasRenderingContext2D, data: ShareCardData, height: number, font: Font, measureAt: MeasureAt) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, CARD_W, height);
  const size = 880;
  drawQr(ctx, data.url, (CARD_W - size) / 2, 70, size, 0);
  const link = fitLink(data.link, CARD_W - 160, [60, 54, 48, 42, 36, 32], measureAt(800));
  ctx.fillStyle = "#1c1c1a";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.font = font(800, link.size);
  let y = 70 + size + 40;
  for (const line of link.lines) {
    ctx.fillText(line, CARD_W / 2, y);
    y += Math.round(link.size * 1.2);
  }
}

/**
 * Draws one format of the card in 1080-unit-wide coordinates; the caller scales the context
 * for formats printed at a higher resolution. Fonts and images must already be loaded.
 */
export function drawShareCard(
  ctx: CanvasRenderingContext2D,
  data: ShareCardData,
  p: CardPalette,
  labels: CardLabels,
  assets: CardAssets,
  family: string,
  format: CardFormat = "story",
  style: CardStyle = CARD_STYLES[data.theme],
) {
  const font: Font = (weight, size) => `${weight} ${size}px ${family}`;
  const measureAt: MeasureAt = (weight) => (text, size) => {
    ctx.font = font(weight, size);
    return ctx.measureText(text).width;
  };
  const { height } = FORMAT_SPECS[format];
  if (format === "poster") drawPoster(ctx, data, p, labels, assets, style, height, font, measureAt);
  else if (format === "qr") drawQrOnly(ctx, data, height, font, measureAt);
  else drawStack(ctx, data, p, labels, assets, style, STACKS[format], height, font, measureAt);
}
