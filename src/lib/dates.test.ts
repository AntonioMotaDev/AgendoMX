import { describe, expect, it } from "vitest";
import { dayPeriod, displayLocalDate, formatRelativeInstant } from "./dates";

describe("displayLocalDate", () => {
  it("formats a calendar date in es-MX without shifting the day", () => {
    expect(displayLocalDate("2026-12-24")).toMatch(/24 de diciembre/);
    expect(displayLocalDate("2026-12-24", true)).toMatch(/jueves,? 24 de diciembre de 2026/i);
    expect(displayLocalDate("2027-01-01")).toMatch(/1 de enero/);
  });
  it("is sentence case: capital first letter, lowercase 'de'", () => {
    expect(displayLocalDate("2026-12-24")).toMatch(/^[A-ZÁÉÍÓÚ][a-záéíóú]+,? 24 de diciembre$/);
    expect(displayLocalDate("2026-12-24", true)).not.toMatch(/ De /);
  });
  it("is stable across machine time zones", () => {
    expect(displayLocalDate("2026-03-01")).toMatch(/1 de marzo/);
  });
});

describe("formatRelativeInstant", () => {
  const tz = "America/Mexico_City";
  // Thursday 3 Dec 2026, 10:00 a.m. in Mexico City.
  const now = new Date("2026-12-03T16:00:00Z");
  const f = (iso: string) => formatRelativeInstant(new Date(iso), now, tz);
  it("says today and tomorrow by name, in the business's zone", () => {
    expect(f("2026-12-03T19:30:00Z")).toBe("hoy 1:30 p.m.");
    expect(f("2026-12-04T16:00:00Z")).toBe("mañana 10:00 a.m.");
    // 05:30 UTC on the 4th is still the 3rd in Mexico City.
    expect(f("2026-12-04T05:30:00Z")).toBe("hoy 11:30 p.m.");
  });
  it("uses the weekday within the week and a short date after that", () => {
    expect(f("2026-12-07T16:00:00Z")).toBe("lunes 10:00 a.m.");
    expect(f("2026-12-18T16:00:00Z")).toMatch(/^vie 18 (de )?dic, 10:00 a\.m\.$/);
  });
});

describe("dayPeriod", () => {
  const tz = "America/Mexico_City"; // UTC-6 all year
  const at = (utc: string) => dayPeriod(new Date(`2026-12-03T${utc}:00Z`), tz);
  it("splits the day at noon and 7 p.m. local time", () => {
    expect(at("12:00")).toBe("morning"); // 6:00 a.m.
    expect(at("17:59")).toBe("morning"); // 11:59 a.m.
    expect(at("18:00")).toBe("afternoon"); // noon
    expect(at("00:59")).toBe("afternoon"); // 6:59 p.m. (still the 2nd locally)
    expect(at("01:00")).toBe("evening"); // 7:00 p.m.
    expect(at("06:00")).toBe("morning"); // midnight is the start of a new morning
  });
  it("uses the business's zone, not the machine's", () => {
    const instant = new Date("2026-12-03T16:00:00Z");
    expect(dayPeriod(instant, tz)).toBe("morning"); // 10:00 a.m. in Mexico City
    expect(dayPeriod(instant, "Asia/Tokyo")).toBe("morning"); // 1:00 a.m. the next day in Tokyo
  });
});
