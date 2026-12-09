import { describe, expect, it } from "vitest";
import { landingCopy as c } from "./landing";

/** Every string the landing shows, flattened, so rules can be checked against all of them at once. */
function allText(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(allText);
  if (value && typeof value === "object") return Object.values(value).flatMap(allText);
  return [];
}
const texts = allText(c);

describe("landing copy", () => {
  it("never names health categories (they are off at launch, see docs/research/LANDING_RESEARCH.md §8.3)", () => {
    const health = /psicolog|fisioterap|nutri[oó]log|nutrici|odontolog|dentist|consulta m[eé]dica/i;
    expect(texts.filter((t) => health.test(t))).toEqual([]);
  });

  it("keeps anchor ids unique", () => {
    const ids = [c.steps.id, c.themes.id, c.pilot.id];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("does not promise what the product lacks today", () => {
    // WhatsApp Business API / automatic WhatsApp, payments and the directory are out of the MVP (CLAUDE.md §10).
    const overpromise = /whatsapp autom|recordatorios autom|pagos? en l[ií]nea|anticipos|marketplace|directorio|rese[ñn]as/i;
    expect(texts.filter((t) => overpromise.test(t))).toEqual([]);
  });

  // Launch gate (stage E7): run with LANDING_LAUNCH=1. The preferential price needs real terms before going public;
  // an invented figure is worse than a visible marker.
  it.skipIf(!process.env.LANDING_LAUNCH)("has the preferential price terms defined", () => {
    expect(c.pilot.priceTerms).not.toBeNull();
  });
});
