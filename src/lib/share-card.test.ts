import { describe, expect, it } from "vitest";
import { displayLink, ellipsize, fitLink, fitText, initialsOf, planServiceList, wrapText, type Measure } from "./share-card";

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
