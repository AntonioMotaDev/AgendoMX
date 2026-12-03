import { describe, expect, it } from "vitest";
import { escapeIcsText, foldIcsLine, googleCalendarUrl, icsDate, toIcs, type CalendarEvent } from "./calendar-event";

const event: CalendarEvent = {
  uid: "0b1c-uuid@agendomx.com",
  title: "Corte de cabello · Barbería Juan",
  start: new Date("2026-12-04T21:00:00Z"),
  end: new Date("2026-12-04T21:30:00Z"),
  location: "Av. Reforma 10, Col. Centro; CDMX",
  description: "Cita agendada con AgendoMX.\nPerfil: https://agendomx.com/barberia-juan",
  url: "https://agendomx.com/barberia-juan",
};

describe("ics helpers", () => {
  it("formats instants in UTC", () => {
    expect(icsDate(new Date("2026-12-04T21:00:00.000Z"))).toBe("20261204T210000Z");
  });
  it("escapes text values", () => {
    expect(escapeIcsText("a,b;c\\d\ne")).toBe("a\\,b\\;c\\\\d\\ne");
  });
  it("folds long lines at 75 octets without breaking characters", () => {
    const folded = foldIcsLine(`SUMMARY:${"ñ".repeat(60)}`);
    const lines = folded.split("\r\n");
    expect(lines.length).toBeGreaterThan(1);
    for (const line of lines) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(lines.slice(1).every((l) => l.startsWith(" "))).toBe(true);
    expect(lines.map((l, i) => (i === 0 ? l : l.slice(1))).join("")).toBe(`SUMMARY:${"ñ".repeat(60)}`);
  });
});

describe("toIcs", () => {
  const ics = toIcs(event, new Date("2026-12-03T18:00:00Z"));
  it("is a single CRLF-terminated event with the appointment's times", () => {
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("DTSTART:20261204T210000Z\r\n");
    expect(ics).toContain("DTEND:20261204T213000Z\r\n");
    expect(ics).toContain("UID:0b1c-uuid@agendomx.com\r\n");
    expect(ics).toContain("LOCATION:Av. Reforma 10\\, Col. Centro\\; CDMX\r\n");
    expect(ics).toContain("TRIGGER:-PT1H");
    expect(ics.split("\r\n").filter((l) => l === "BEGIN:VEVENT")).toHaveLength(1);
  });
  it("leaves out the location when there is none", () => {
    expect(toIcs({ ...event, location: null }, new Date())).not.toContain("LOCATION:");
  });
});

describe("googleCalendarUrl", () => {
  it("prefills title, dates, details and place", () => {
    const url = new URL(googleCalendarUrl(event));
    expect(url.origin).toBe("https://calendar.google.com");
    expect(url.searchParams.get("action")).toBe("TEMPLATE");
    expect(url.searchParams.get("dates")).toBe("20261204T210000Z/20261204T213000Z");
    expect(url.searchParams.get("text")).toBe(event.title);
    expect(url.searchParams.get("location")).toBe(event.location);
  });
});
