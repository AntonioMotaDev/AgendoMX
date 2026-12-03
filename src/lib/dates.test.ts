import { describe, expect, it } from "vitest";
import { displayLocalDate, formatRelativeInstant } from "./dates";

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
