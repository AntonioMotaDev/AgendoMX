import { describe, expect, it } from "vitest";
import type { AvailabilityRule } from "./availability";
import { earliest, nextSlotByService, openStatus, type ProfileSchedule } from "./profile-status";

const tz = "America/Mexico_City"; // UTC−6, no DST
// Mon–Fri 9–14 and 16–20 (split shift).
const rules: AvailabilityRule[] = [1, 2, 3, 4, 5].flatMap((weekday) => [
  { weekday, startTime: "09:00", endTime: "14:00" },
  { weekday, startTime: "16:00", endTime: "20:00" },
]);
const schedule = (over: Partial<ProfileSchedule> = {}): ProfileSchedule => ({
  timezone: tz,
  rules,
  exceptions: [],
  busy: [],
  leadTimeMin: 0,
  windowDays: 30,
  ...over,
});
/** Local Mexico City wall-clock → instant. */
const local = (date: string, time: string) => new Date(`${date}T${time}:00-06:00`);

describe("openStatus", () => {
  it("is open inside a shift and closes at the end of that shift", () => {
    // Thursday 3 Dec 2026, 10:00.
    expect(openStatus(schedule(), local("2026-12-03", "10:00"))).toEqual({ state: "open", closesAt: local("2026-12-03", "14:00") });
  });
  it("between shifts it is closed and opens at the next shift", () => {
    expect(openStatus(schedule(), local("2026-12-03", "15:00"))).toEqual({ state: "closed", opensAt: local("2026-12-03", "16:00") });
  });
  it("after hours on Friday it opens on Monday", () => {
    expect(openStatus(schedule(), local("2026-12-04", "21:00"))).toEqual({ state: "closed", opensAt: local("2026-12-07", "09:00") });
  });
  it("a closed exception wins over the weekly hours", () => {
    const s = schedule({ exceptions: [{ date: "2026-12-03", type: "closed" }] });
    expect(openStatus(s, local("2026-12-03", "10:00"))).toEqual({ state: "closed", opensAt: local("2026-12-04", "09:00") });
  });
  it("custom hours replace the weekly hours", () => {
    const s = schedule({ exceptions: [{ date: "2026-12-03", type: "custom_hours", startTime: "12:00", endTime: "13:00" }] });
    expect(openStatus(s, local("2026-12-03", "10:00"))).toEqual({ state: "closed", opensAt: local("2026-12-03", "12:00") });
  });
  it("without hours it never opens", () => {
    expect(openStatus(schedule({ rules: [] }), local("2026-12-03", "10:00"))).toEqual({ state: "closed", opensAt: null });
  });
});

describe("nextSlotByService", () => {
  const services = [
    { id: "short", durationMin: 30, bufferAfterMin: 0 },
    { id: "long", durationMin: 180, bufferAfterMin: 0 },
  ];
  it("finds the first slot that fits each service", () => {
    const now = local("2026-12-03", "12:10");
    const next = nextSlotByService(schedule(), services, now);
    expect(next.get("short")).toEqual(local("2026-12-03", "12:15"));
    // 3 h no longer fit before 14:00; the afternoon shift (16–20) takes them.
    expect(next.get("long")).toEqual(local("2026-12-03", "16:00"));
  });
  it("respects busy ranges and lead time", () => {
    const now = local("2026-12-03", "08:00");
    const busy = [{ start: local("2026-12-03", "09:00"), end: local("2026-12-03", "10:00") }];
    const next = nextSlotByService(schedule({ busy, leadTimeMin: 120 }), services, now);
    expect(next.get("short")).toEqual(local("2026-12-03", "10:00"));
  });
  it("is null when nothing opens within the horizon", () => {
    const next = nextSlotByService(schedule({ rules: [] }), services, local("2026-12-03", "10:00"));
    expect(next.get("short")).toBeNull();
  });
  it("earliest() picks the soonest non-null start", () => {
    expect(earliest([null, local("2026-12-04", "09:00"), local("2026-12-03", "16:00")])).toEqual(local("2026-12-03", "16:00"));
    expect(earliest([null])).toBeNull();
  });
});
