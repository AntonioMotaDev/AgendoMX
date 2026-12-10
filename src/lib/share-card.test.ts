import { describe, expect, it } from "vitest";
import { CARD_FORMATS, displayLink, formatPixels, ellipsize, fitLink, fitText, initialsOf, planCardLayout, planServiceList, summarizeHours, taglineOf, withAlpha, wrapText, type Measure } from "./share-card";

// Every character is half the font size wide: easy numbers to reason about.
const measure: Measure = (text, size) => Array.from(text).length * size * 0.5;

describe("initialsOf", () => {
  it("takes the first letter of the first two words", () => {
    expect(initialsOf("Barbería Don Juan")).toBe("BD");
    expect(initialsOf("  ñandú  ")).toBe("Ñ");
    expect(initialsOf("& Co. Uñas")).toBe("CU");
    expect(initialsOf("")).toBe("·");
    expect(initialsOf("Barbería y Estética Don Juan")).toBe("BE");
    expect(initialsOf("La Barbería")).toBe("LB");
  });
});

describe("displayLink", () => {
  it("drops the scheme", () => {
    expect(displayLink("https://agendomx.com/barberia-juan")).toBe("agendomx.com/barberia-juan");
    expect(displayLink("http://localhost:3100/demo")).toBe("localhost:3100/demo");
  });
});

describe("ellipsize", () => {
  it("keeps text that fits and shortens text that does not", () => {
    expect(ellipsize("Corte", 100, 20, measure)).toBe("Corte");
    const short = ellipsize("Corte de cabello clásico", 100, 20, measure);
    expect(short.endsWith("…")).toBe(true);
    expect(measure(short, 20)).toBeLessThanOrEqual(100);
  });
});

describe("wrapText", () => {
  it("breaks at spaces", () => {
    // 10 chars per line at size 20 in 100px.
    expect(wrapText("Barbería Don Juan", 100, 20, measure, 3)).toEqual({ lines: ["Barbería", "Don Juan"], truncated: false });
  });
  it("splits words wider than a line", () => {
    const { lines } = wrapText("agendomx.com/barberia", 100, 20, measure, 3);
    expect(lines).toEqual(["agendomx.c", "om/barberi", "a"]);
  });
  it("shortens the last line when it runs out of lines", () => {
    const { lines, truncated } = wrapText("uno dos tres cuatro cinco seis siete", 100, 20, measure, 2);
    expect(truncated).toBe(true);
    expect(lines).toHaveLength(2);
    expect(lines[1]!.endsWith("…")).toBe(true);
    for (const line of lines) expect(measure(line, 20)).toBeLessThanOrEqual(100);
  });
});

describe("fitText", () => {
  it("uses the largest size that fits without cutting", () => {
    // "Barbería Don Juan" (17 chars): one line needs ≤ 11.7px; two lines fit at 20 (max word "Don Juan" 8 chars).
    expect(fitText("Barbería Don Juan", 100, [40, 30, 20], measure, 2)).toEqual({ size: 20, lines: ["Barbería", "Don Juan"] });
    expect(fitText("Hola", 100, [40, 30], measure, 1)).toEqual({ size: 40, lines: ["Hola"] });
  });
  it("falls back to the smallest size, shortened", () => {
    const result = fitText("Un nombre larguísimo que no cabe en ninguna parte", 100, [40, 30], measure, 1);
    expect(result.size).toBe(30);
    expect(result.lines[0]!.endsWith("…")).toBe(true);
  });
});

describe("fitLink", () => {
  it("keeps the link on one line when it fits", () => {
    expect(fitLink("agendomx.com/juan", 200, [40, 20], measure)).toEqual({ size: 20, lines: ["agendomx.com/juan"] });
  });
  it("splits before the path instead of inside the slug", () => {
    // 26 chars in one line would need size ≤ 10; split (12 + 14 chars) it fits at 20.
    expect(fitLink("agendomx.com/barberia-juan", 140, [40, 20, 10], measure)).toEqual({ size: 20, lines: ["agendomx.com", "/barberia-juan"] });
  });
  it("shortens what still does not fit", () => {
    const { lines } = fitLink("agendomx.com/una-barberia-con-un-nombre-larguisimo", 100, [20], measure);
    expect(lines[0]).toBe("agendomx.…");
    expect(lines[1]!.endsWith("…")).toBe(true);
  });
});

describe("planServiceList", () => {
  const sizes = { chrome: 100, row: 100, more: 50 };
  it("shows every service when they fit", () => {
    expect(planServiceList(3, 400, sizes)).toEqual({ rows: 3, more: 0 });
  });
  it("caps the list and counts the rest", () => {
    expect(planServiceList(9, 2000, sizes)).toEqual({ rows: 4, more: 5 });
  });
  it("leaves room for the '+N más' line", () => {
    // 3 rows would fit alone (400), but with the extra line only 2 do.
    expect(planServiceList(5, 400, sizes)).toEqual({ rows: 2, more: 3 });
  });
  it("draws nothing without services or room", () => {
    expect(planServiceList(0, 1000, sizes)).toEqual({ rows: 0, more: 0 });
    expect(planServiceList(3, 120, sizes)).toEqual({ rows: 0, more: 0 });
  });
});

describe("taglineOf", () => {
  it("takes the first sentence, without its final period", () => {
    expect(taglineOf("Cortes con precisión. Agenda en línea.")).toBe("Cortes con precisión");
    expect(taglineOf("  Terapia   individual\ny de pareja  ")).toBe("Terapia individual y de pareja");
    expect(taglineOf("¿Listo para tu cambio? Ven.")).toBe("¿Listo para tu cambio?");
    expect(taglineOf("Versión 2.0 del estudio")).toBe("Versión 2.0 del estudio");
  });
  it("is null without a description", () => {
    expect(taglineOf(null)).toBeNull();
    expect(taglineOf("   ")).toBeNull();
  });
});

describe("summarizeHours", () => {
  const labels = { days: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"], through: "a", and: "y" };
  const day = (weekday: number, ...ranges: Array<[string, string]>) => ({ weekday, ranges: ranges.map(([start, end]) => ({ start, end })) });
  it("groups a run of days with the same hours", () => {
    expect(summarizeHours([1, 2, 3, 4, 5, 6].map((d) => day(d, ["10:00:00", "20:00:00"])), labels)).toEqual(["Lun a Sáb · 10:00 – 20:00"]);
  });
  it("runs Monday first, so a weekend that wraps reads naturally", () => {
    expect(summarizeHours([2, 3, 4, 5, 6, 0].map((d) => day(d, ["10:00", "20:00"])), labels)).toEqual(["Mar a Dom · 10:00 – 20:00"]);
    expect(summarizeHours([6, 0].map((d) => day(d, ["09:00", "14:00"])), labels)).toEqual(["Sáb y Dom · 9:00 – 14:00"]);
  });
  it("lists split shifts and two different schedules", () => {
    const week = [...[1, 2, 3, 4, 5].map((d) => day(d, ["16:00", "20:00"], ["10:00", "14:00"])), day(6, ["09:00", "15:00"])];
    expect(summarizeHours(week, labels)).toEqual(["Lun a Vie · 10:00 – 14:00 y 16:00 – 20:00", "Sáb · 9:00 – 15:00"]);
  });
  it("lists days that are not in a row", () => {
    expect(summarizeHours([1, 3, 5].map((d) => day(d, ["08:00", "13:00"])), labels)).toEqual(["Lun, Mié y Vie · 8:00 – 13:00"]);
  });
  it("gives up on more than two schedules or none", () => {
    expect(summarizeHours([day(1, ["09:00", "10:00"]), day(2, ["10:00", "11:00"]), day(3, ["11:00", "12:00"])], labels)).toEqual([]);
    expect(summarizeHours([day(1)], labels)).toEqual([]);
  });
});

describe("withAlpha", () => {
  it("turns hex colors into rgba", () => {
    expect(withAlpha("#efece6", 0.5)).toBe("rgba(239, 236, 230, 0.5)");
    expect(withAlpha(" #fff", 0)).toBe("rgba(255, 255, 255, 0)");
  });
  it("leaves other colors alone", () => {
    expect(withAlpha("rgb(1, 2, 3)", 0.5)).toBe("rgb(1, 2, 3)");
  });
});

describe("planCardLayout", () => {
  const base = { taglineLine: 50, taglineGap: 20, list: { chrome: 50, row: 100, more: 50 }, featured: 160 };
  it("draws a single service as a featured block and leaves the rest as extra", () => {
    const plan = planCardLayout({ ...base, available: 600, taglineLines: 2, services: 1 });
    expect(plan).toMatchObject({ taglineLines: 2, featured: true, servicesHeight: 160, extra: 600 - 120 - 160 });
  });
  it("gives up the tagline's second line to show every service", () => {
    // 4 rows need 450: with a two-line tagline (120) only 3 fit in 550; with one line (70) all do.
    const plan = planCardLayout({ ...base, available: 550, taglineLines: 2, services: 4 });
    expect(plan).toMatchObject({ taglineLines: 1, featured: false, list: { rows: 4, more: 0 }, extra: 30 });
  });
  it("keeps one tagline line and counts the rest when services still do not fit", () => {
    const plan = planCardLayout({ ...base, available: 400, taglineLines: 2, services: 8 });
    expect(plan.taglineLines).toBe(1);
    expect(plan.list).toEqual({ rows: 2, more: 6 });
  });
  it("can let the tagline go entirely when allowed", () => {
    // 3 rows need 350: only without the tagline (one line = 70).
    const plan = planCardLayout({ ...base, available: 380, taglineLines: 1, minTaglineLines: 0, services: 3 });
    expect(plan).toMatchObject({ taglineLines: 0, list: { rows: 3, more: 0 } });
    expect(planCardLayout({ ...base, available: 380, taglineLines: 1, services: 3 }).taglineLines).toBe(1);
  });
  it("keeps the option that shows the most services", () => {
    // 6 services, max 4: 1 tagline line → 2 rows + more; none → 3 rows + more. Neither shows 4.
    const plan = planCardLayout({ ...base, available: 420, taglineLines: 1, minTaglineLines: 0, services: 6 });
    expect(plan).toMatchObject({ taglineLines: 0, list: { rows: 3, more: 3 } });
  });
  it("hands everything to the cover when there is nothing to list", () => {
    expect(planCardLayout({ ...base, available: 500, taglineLines: 0, services: 0 })).toMatchObject({ servicesHeight: 0, extra: 500 });
  });
});

describe("formatPixels", () => {
  it("gives each format its output size", () => {
    expect(formatPixels("story")).toEqual({ width: 1080, height: 1920 });
    expect(formatPixels("portrait")).toEqual({ width: 1080, height: 1350 });
    expect(formatPixels("square")).toEqual({ width: 1080, height: 1080 });
    expect(formatPixels("poster")).toEqual({ width: 1700, height: 2200 });
    expect(formatPixels("qr")).toEqual({ width: 1620, height: 1800 });
  });
  it("never goes past what a phone canvas can hold", () => {
    for (const f of CARD_FORMATS) {
      const { width, height } = formatPixels(f);
      expect(width * height).toBeLessThanOrEqual(16_777_216);
    }
  });
});
