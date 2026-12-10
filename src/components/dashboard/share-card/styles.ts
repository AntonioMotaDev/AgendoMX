import type { BusinessTheme } from "@/lib/themes";

/**
 * How each theme composes the share card. Colors come from the theme's `--t-*` tokens; this
 * table only holds the shape decisions, so one drawing function serves all six themes
 * (docs/BRAND.md §6.3 has their personalities). What never changes per theme: the order of
 * the content, the QR (dark on white, same size), the margins and the AgendoMX signature.
 */

/** Bottom edge of the cover: fade into the page, a straight cut with an accent line, an arch, a wave or a slant. */
export type CoverEdge = "fade" | "line" | "arch" | "wave" | "slant";

export type CardRule = { kind: "bar"; w: number; h: number } | { kind: "dots" };

export interface CardStyle {
  /** Header (logo, name, subtitle, tagline, hours) and the single featured service. Lists stay left-aligned. */
  align: "center" | "left";
  /** Logo corner radius as a fraction of its size: 0.5 is a circle. */
  logoRadius: number;
  edge: CoverEdge;
  /** Accent mark under the name. */
  rule: CardRule;
  /** Corner radius of the call-to-action block. */
  ctaRadius: number;
}

export const CARD_STYLES: Record<BusinessTheme, CardStyle> = {
  // Minimalist, editorial: centered, the photo melts into the page.
  studio: { align: "center", logoRadius: 0.5, edge: "fade", rule: { kind: "bar", w: 88, h: 8 }, ctaRadius: 48 },
  // Sophisticated, precise: left-aligned, straight cut with a fine accent line, tight corners.
  noir: { align: "left", logoRadius: 0.16, edge: "line", rule: { kind: "bar", w: 128, h: 4 }, ctaRadius: 20 },
  // Warm, delicate: centered, soft arch, dotted mark, very round corners.
  bloom: { align: "center", logoRadius: 0.5, edge: "arch", rule: { kind: "dots" }, ctaRadius: 64 },
  // Natural, organic: centered, a gentle wave and a softened square logo.
  earth: { align: "center", logoRadius: 0.34, edge: "wave", rule: { kind: "bar", w: 64, h: 10 }, ctaRadius: 56 },
  // Fresh, clean: left-aligned and airy, the photo fades out.
  coast: { align: "left", logoRadius: 0.5, edge: "fade", rule: { kind: "bar", w: 72, h: 6 }, ctaRadius: 40 },
  // Energetic, urban: left-aligned, a slanted cut with an accent stripe, a bold block mark.
  signal: { align: "left", logoRadius: 0.24, edge: "slant", rule: { kind: "bar", w: 72, h: 16 }, ctaRadius: 28 },
};
