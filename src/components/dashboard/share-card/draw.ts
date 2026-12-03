import { encode } from "uqr";
import { COVER_ART_H, COVER_ART_W, coverBars } from "@/components/public/cover-art";
import { CARD_H, CARD_W, ellipsize, fitLink, fitText, planServiceList, type Measure, type ShareCardData } from "@/lib/share-card";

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
  more: (n: number) => string;
  ctaTitle: string;
  ctaHint: string;
  footer: string;
}

export interface CardAssets {
  logo: HTMLImageElement | null;
  cover: HTMLImageElement | null;
}

const PAD = 72;
const INNER = CARD_W - PAD * 2;
const COVER_H = 432; // 2.5:1, the same frame the owner cropped the cover to.
const LOGO_D = 232;
const LOGO_RING = 12;
const CTA_H = 392;
const CTA_BOTTOM = CARD_H - 150;
const FOOTER_Y = CARD_H - 100;

const LIST = { pad: 44, header: 30, headerGap: 22, row: 124, more: 64 } as const;

function drawImageCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
}

function drawCover(ctx: CanvasRenderingContext2D, data: ShareCardData, p: CardPalette, cover: HTMLImageElement | null) {
  if (cover) return drawImageCover(ctx, cover, 0, 0, CARD_W, COVER_H);
  // Same "time blocks" pattern as the profile's default cover, scaled to fill.
  ctx.save();
  ctx.fillStyle = p.cover;
  ctx.fillRect(0, 0, CARD_W, COVER_H);
  const scale = Math.max(CARD_W / COVER_ART_W, COVER_H / COVER_ART_H);
  ctx.translate((CARD_W - COVER_ART_W * scale) / 2, (COVER_H - COVER_ART_H * scale) / 2);
  ctx.scale(scale, scale);
  const tone = { a: p.accent, p: p.primary, s: p.soft } as const;
  for (const b of coverBars(data.theme)) {
    ctx.globalAlpha = b.opacity;
    ctx.fillStyle = tone[b.tone];
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, 16, 8);
    ctx.fill();
  }
  ctx.restore();
}

function drawLogo(ctx: CanvasRenderingContext2D, data: ShareCardData, p: CardPalette, logo: HTMLImageElement | null, font: (w: number, s: number) => string) {
  const cx = CARD_W / 2;
  const cy = COVER_H;
  const r = LOGO_D / 2;
  ctx.fillStyle = p.bg;
  ctx.beginPath();
  ctx.arc(cx, cy, r + LOGO_RING, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  if (logo) {
    ctx.fillStyle = "#ffffff"; // transparent PNG logos sit on white, as on the profile.
    ctx.fillRect(cx - r, cy - r, LOGO_D, LOGO_D);
    drawImageCover(ctx, logo, cx - r, cy - r, LOGO_D, LOGO_D);
  } else {
    ctx.fillStyle = p.primary;
    ctx.fillRect(cx - r, cy - r, LOGO_D, LOGO_D);
    ctx.fillStyle = p.onp;
    ctx.font = font(800, 92);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(data.initials, cx, cy + 4);
  }
  ctx.restore();
}

function drawQr(ctx: CanvasRenderingContext2D, url: string, x: number, y: number, size: number) {
  // Dark on white with a quiet zone, whatever the theme: it has to scan from a screen.
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, 28);
  ctx.fill();
  const quiet = 26;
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

/** Draws the whole card. Fonts and images must already be loaded. */
export function drawShareCard(ctx: CanvasRenderingContext2D, data: ShareCardData, p: CardPalette, labels: CardLabels, assets: CardAssets, family: string) {
  const font = (weight: number, size: number) => `${weight} ${size}px ${family}`;
  const measureAt =
    (weight: number): Measure =>
    (text, size) => {
      ctx.font = font(weight, size);
      return ctx.measureText(text).width;
    };

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  drawCover(ctx, data, p, assets.cover);
  drawLogo(ctx, data, p, assets.logo, font);

  // Name and subtitle, centered under the logo.
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  let y = COVER_H + LOGO_D / 2 + 44;
  const name = fitText(data.name, INNER, [92, 80, 68, 58], measureAt(800), 2);
  ctx.fillStyle = p.text;
  ctx.font = font(800, name.size);
  for (const line of name.lines) {
    ctx.fillText(line, CARD_W / 2, y);
    y += Math.round(name.size * 1.12);
  }
  if (data.subtitle) {
    y += 16;
    ctx.fillStyle = p.muted;
    ctx.font = font(600, 38);
    ctx.fillText(ellipsize(data.subtitle, INNER, 38, measureAt(600)), CARD_W / 2, y);
    y += 50;
  }

  // Services: as many rows as fit above the call to action, centered in the space left.
  const ctaTop = CTA_BOTTOM - CTA_H;
  const top = y + 48;
  const available = ctaTop - 48 - top;
  const chrome = LIST.pad * 2 + LIST.header + LIST.headerGap;
  const plan = planServiceList(data.services.length, available, { chrome, row: LIST.row, more: LIST.more });
  if (plan.rows > 0) {
    const h = chrome + plan.rows * LIST.row + (plan.more ? LIST.more : 0);
    const cardY = top + Math.max(0, Math.floor((available - h) / 2));
    ctx.fillStyle = p.surface;
    ctx.strokeStyle = p.line;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(PAD, cardY, INNER, h, 40);
    ctx.fill();
    ctx.stroke();

    const left = PAD + 48;
    const right = PAD + INNER - 48;
    let ry = cardY + LIST.pad;
    ctx.textAlign = "left";
    ctx.fillStyle = p.muted;
    ctx.font = font(800, 28);
    ctx.fillText(labels.services.toLocaleUpperCase("es-MX"), left, ry);
    ry += LIST.header + LIST.headerGap;

    data.services.slice(0, plan.rows).forEach((s, i) => {
      if (i > 0) {
        ctx.fillStyle = p.line;
        ctx.fillRect(left, ry, right - left, 2);
      }
      const priceW = s.price ? measureAt(800)(s.price, 40) : 0;
      const textW = right - left - (priceW ? priceW + 32 : 0);
      ctx.textAlign = "left";
      ctx.fillStyle = p.text;
      ctx.font = font(700, 40);
      ctx.fillText(ellipsize(s.name, textW, 40, measureAt(700)), left, ry + 22);
      ctx.fillStyle = p.muted;
      ctx.font = font(600, 30);
      ctx.fillText(ellipsize(s.detail, textW, 30, measureAt(600)), left, ry + 72);
      if (s.price) {
        ctx.textAlign = "right";
        ctx.fillStyle = p.text;
        ctx.font = font(800, 40);
        ctx.fillText(s.price, right, ry + 40);
      }
      ry += LIST.row;
    });
    if (plan.more) {
      ctx.textAlign = "left";
      ctx.fillStyle = p.muted;
      ctx.font = font(700, 30);
      ctx.fillText(labels.more(plan.more), left, ry + 14);
    }
  }

  // Call to action: QR on the left, title, hint and link on the right.
  ctx.fillStyle = p.primary;
  ctx.beginPath();
  ctx.roundRect(PAD, ctaTop, INNER, CTA_H, 48);
  ctx.fill();
  const qrSize = CTA_H - 80;
  drawQr(ctx, data.url, PAD + 40, ctaTop + 40, qrSize);

  const tx = PAD + 40 + qrSize + 44;
  const tw = PAD + INNER - 40 - tx;
  const title = fitText(labels.ctaTitle, tw, [56, 48, 42], measureAt(800), 2);
  const hint = fitText(labels.ctaHint, tw, [30, 26], measureAt(600), 2);
  const link = fitLink(data.link, tw, [40, 36, 32, 28, 24], measureAt(800));
  const lh = (size: number) => Math.round(size * 1.18);
  const blockH = title.lines.length * lh(title.size) + 18 + hint.lines.length * lh(hint.size) + 14 + link.lines.length * lh(link.size);
  let ty = ctaTop + Math.round((CTA_H - blockH) / 2);
  ctx.textAlign = "left";
  ctx.fillStyle = p.onp;
  ctx.font = font(800, title.size);
  for (const line of title.lines) {
    ctx.fillText(line, tx, ty);
    ty += lh(title.size);
  }
  ty += 18;
  ctx.globalAlpha = 0.86;
  ctx.font = font(600, hint.size);
  for (const line of hint.lines) {
    ctx.fillText(line, tx, ty);
    ty += lh(hint.size);
  }
  ctx.globalAlpha = 1;
  ty += 14;
  ctx.font = font(800, link.size);
  for (const line of link.lines) {
    ctx.fillText(line, tx, ty);
    ty += lh(link.size);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = p.muted;
  ctx.font = font(600, 28);
  ctx.fillText(labels.footer, CARD_W / 2, FOOTER_Y);
}
