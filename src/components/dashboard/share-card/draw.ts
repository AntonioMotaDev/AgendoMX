import { encode } from "uqr";
import { COVER_ART_H, COVER_ART_W, coverBars } from "@/components/public/cover-art";
import { CARD_H, CARD_W, ellipsize, fitLink, fitText, planCardLayout, withAlpha, type Measure, type ShareCardData } from "@/lib/share-card";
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
 * Composition, top to bottom: cover that fades into the page, logo over the fade, name with
 * an accent rule, category · city, tagline, hours, services, call to action, signature.
 * The header and the call to action are fixed; `planCardLayout` decides what the services
 * get and turns any leftover into a taller cover and wider gaps, so a business with one
 * service gets a bold card instead of an empty one.
 */
const PAD = 72;
const INNER = CARD_W - PAD * 2;
const COVER_MIN = 360;
const COVER_MAX = 660;
const LOGO_D = 216;
const LOGO_RING = 10;
/** The logo's center sits this far above the bottom of the cover, inside the fade. */
const LOGO_LIFT = 52;
const NAME_SIZES = [96, 84, 72, 60] as const;
const RULE_GAP = 22;
/** Height every rule style takes, so the layout does not depend on the theme. */
const RULE_H = 16;
const SUBTITLE = { gap: 26, size: 36, h: 46 } as const;
const TAGLINE = { gap: 26, size: 40, line: 52 } as const;
const HOURS = { gap: 22, size: 31, line: 42, icon: 30 } as const;
const GAP_MIN = 48;
const CTA_H = 320;
const CTA_BOTTOM = CARD_H - 150;
const FOOTER_Y = CARD_H - 76;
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

/** Draws the whole card. Fonts and images must already be loaded. */
export function drawShareCard(ctx: CanvasRenderingContext2D, data: ShareCardData, p: CardPalette, labels: CardLabels, assets: CardAssets, family: string, style: CardStyle = CARD_STYLES[data.theme]) {
  const font = (weight: number, size: number) => `${weight} ${size}px ${family}`;
  const measureAt =
    (weight: number): Measure =>
    (text, size) => {
      ctx.font = font(weight, size);
      return ctx.measureText(text).width;
    };

  // Measure the header first: its height decides how much room the rest gets.
  const name = fitText(data.name, INNER, NAME_SIZES, measureAt(800), 2);
  const centered = style.align === "center";
  const taglineW = centered ? INNER - 40 : INNER;
  const tagline = data.tagline ? fitText(data.tagline, taglineW, [TAGLINE.size], measureAt(500), 2) : null;
  const hours = data.hours.slice(0, 2);
  const headerFixed =
    LOGO_D / 2 + LOGO_RING - LOGO_LIFT + 40 + name.lines.length * nameLine(name.size) + RULE_GAP + RULE_H + (data.subtitle ? SUBTITLE.gap + SUBTITLE.h : 0) + (hours.length ? HOURS.gap + hours.length * HOURS.line : 0);
  const ctaTop = CTA_BOTTOM - CTA_H;
  const plan = planCardLayout({
    available: ctaTop - GAP_MIN * 2 - COVER_MIN - headerFixed,
    taglineLines: tagline?.lines.length ?? 0,
    taglineLine: TAGLINE.line,
    taglineGap: TAGLINE.gap,
    services: data.services.length,
    list: { chrome: LIST.header + LIST.headerGap, row: LIST.row, more: LIST.more },
    featured: FEATURED_H,
  });
  // Leftover space: most of it to the cover (the most striking part), the rest to the gaps.
  // Without services (all hidden) there is nothing to space out: the cover takes almost all of it.
  const coverMax = plan.servicesHeight > 0 ? COVER_MAX : COVER_MAX + 260;
  const coverH = COVER_MIN + Math.min(coverMax - COVER_MIN, Math.round(plan.extra * (plan.servicesHeight > 0 ? 0.65 : 0.9)));
  // The call to action is pinned, so only the gap above the services needs setting: half of what is left.
  const gap = GAP_MIN + Math.round((plan.extra - (coverH - COVER_MIN)) / 2);

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  drawCover(ctx, data, p, assets.cover, coverH, style.edge);
  const logoY = coverH - LOGO_LIFT;
  drawLogo(ctx, data, p, assets.logo, centered ? CARD_W / 2 : PAD + LOGO_RING + LOGO_D / 2, logoY, style.logoRadius, font);

  // Name, accent rule and subtitle under the logo, centered or flush left as the theme says.
  const cx = CARD_W / 2;
  const ax = centered ? cx : PAD;
  const align: CanvasTextAlign = centered ? "center" : "left";
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  let y = logoY + LOGO_D / 2 + LOGO_RING + 40;
  ctx.fillStyle = p.text;
  ctx.font = font(800, name.size);
  for (const line of name.lines) {
    ctx.fillText(line, ax, y);
    y += nameLine(name.size);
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
    const { w, h } = style.rule;
    ctx.roundRect(centered ? cx - w / 2 : PAD, y + (RULE_H - h) / 2, w, h, Math.min(h / 2, 4));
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
  if (tagline && plan.taglineLines > 0) {
    y += TAGLINE.gap;
    const lines = plan.taglineLines < tagline.lines.length ? fitText(data.tagline!, taglineW, [TAGLINE.size], measureAt(500), plan.taglineLines).lines : tagline.lines;
    ctx.textAlign = align;
    ctx.fillStyle = p.text;
    ctx.font = font(500, TAGLINE.size);
    for (const line of lines) {
      ctx.fillText(line, ax, y);
      y += TAGLINE.line;
    }
  }
  if (hours.length) {
    y += HOURS.gap;
    hours.forEach((raw, i) => {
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
  ctx.roundRect(PAD, ctaTop, INNER, CTA_H, style.ctaRadius);
  ctx.fill();
  const qrInset = 36;
  const qrSize = CTA_H - qrInset * 2;
  drawQr(ctx, data.url, PAD + qrInset, ctaTop + qrInset, qrSize, Math.min(28, Math.max(12, style.ctaRadius - 16)));

  const sepX = PAD + qrInset + qrSize + 36;
  ctx.fillStyle = withAlpha(p.onp, 0.28);
  ctx.fillRect(sepX, ctaTop + 64, 3, CTA_H - 128);

  const tx = sepX + 3 + 36;
  const tw = PAD + INNER - 36 - tx;
  const pillPad = { x: 26, y: 16 };
  const title = fitText(labels.ctaTitle, tw, [58, 50, 44], measureAt(800), 2);
  const hint = fitText(labels.ctaHint, tw, [30, 26], measureAt(600), 2);
  // In the pill one line reads best: shrink first, split before the path only as a last resort.
  const linkW = tw - pillPad.x * 2;
  const linkSizes = [34, 31, 28, 26, 24, 22] as const;
  const oneLine = linkSizes.find((size) => measureAt(800)(data.link, size) <= linkW);
  const link = oneLine ? { size: oneLine, lines: [data.link] } : fitLink(data.link, linkW, [30, 26, 24, 22], measureAt(800));
  const lh = (size: number) => Math.round(size * 1.2);
  const pillH = link.lines.length * lh(link.size) + pillPad.y * 2;
  const blockH = title.lines.length * lh(title.size) + 12 + hint.lines.length * lh(hint.size) + 22 + pillH;
  let ty = ctaTop + Math.round((CTA_H - blockH) / 2);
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
  const pillW = Math.max(...link.lines.map((l) => measureAt(800)(l, link.size))) + pillPad.x * 2;
  ctx.fillStyle = p.onp;
  ctx.beginPath();
  ctx.roundRect(tx, ty, pillW, pillH, Math.min(pillH / 2, 30, style.ctaRadius));
  ctx.fill();
  ctx.fillStyle = p.primary;
  ctx.font = font(800, link.size);
  let ly = ty + pillPad.y + Math.round((lh(link.size) - link.size) / 2);
  for (const line of link.lines) {
    ctx.fillText(line, tx + pillPad.x, ly);
    ly += lh(link.size);
  }

  // Signature: isotipo + "Agenda en línea con AgendoMX", small and centered.
  const lead = `${labels.footer} `;
  const leadW = measureAt(600)(lead, 28);
  const brandW = measureAt(800)(labels.brand, 28);
  const icon = 36;
  const total = icon + 14 + leadW + brandW;
  const fx = cx - total / 2;
  ctx.save();
  ctx.translate(fx, FOOTER_Y - icon / 2);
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
  ctx.fillText(lead, fx + icon + 14, FOOTER_Y + 2);
  ctx.fillStyle = p.text;
  ctx.font = font(800, 28);
  ctx.fillText(labels.brand, fx + icon + 14 + leadW, FOOTER_Y + 2);
  ctx.textBaseline = "top";
}
