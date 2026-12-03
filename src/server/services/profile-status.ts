/**
 * What the public profile says about time: the next open slot of each service and
 * whether the business is open right now. Pure, no I/O. Same rules as the booking
 * engine (availability.ts), so the profile never promises a time the wizard does not offer.
 */
import { addDays, toLocalDate, zonedToUtc } from "@/lib/time";
import { blocksForDate, computeAvailability, type AvailabilityException, type AvailabilityRule, type BusyInterval } from "./availability";

/** How far ahead the profile looks for a "next slot". Beyond this the row just invites to see the times. */
export const NEXT_SLOT_HORIZON_DAYS = 14;
/** How far ahead "abre …" looks for the next opening. */
export const OPEN_STATUS_LOOKAHEAD_DAYS = 7;

export interface ProfileSchedule {
  timezone: string;
  rules: readonly AvailabilityRule[];
  exceptions: readonly AvailabilityException[];
  busy: readonly BusyInterval[];
  leadTimeMin: number;
  windowDays: number;
}

export interface SlotService {
  id: string;
  durationMin: number;
  bufferAfterMin: number;
}

/** First bookable start of each service within the horizon (and the booking window), or null. */
export function nextSlotByService(schedule: ProfileSchedule, services: readonly SlotService[], now: Date): Map<string, Date | null> {
  const result = new Map<string, Date | null>();
  const windowDays = Math.min(schedule.windowDays, NEXT_SLOT_HORIZON_DAYS);
  for (const service of services) {
    if (windowDays <= 0 || service.durationMin <= 0) {
      result.set(service.id, null);
      continue;
    }
    const days = computeAvailability({
      timezone: schedule.timezone,
      rules: schedule.rules,
      exceptions: schedule.exceptions,
      busy: schedule.busy,
      durationMin: service.durationMin,
      bufferAfterMin: service.bufferAfterMin,
      leadTimeMin: schedule.leadTimeMin,
      windowDays,
      now,
    });
    result.set(service.id, days.find((d) => d.slots.length > 0)?.slots[0]?.start ?? null);
  }
  return result;
}

/** Earliest of the given starts, ignoring nulls. */
export function earliest(starts: Iterable<Date | null>): Date | null {
  let best: Date | null = null;
  for (const s of starts) if (s && (!best || s.getTime() < best.getTime())) best = s;
  return best;
}

export type OpenStatus = { state: "open"; closesAt: Date } | { state: "closed"; opensAt: Date | null };

/**
 * Open right now according to the weekly hours and the exceptions (holidays, special hours).
 * Merged blocks mean a split shift closes at the end of the current shift, not of the day.
 */
export function openStatus(input: Pick<ProfileSchedule, "timezone" | "rules" | "exceptions">, now: Date, lookaheadDays = OPEN_STATUS_LOOKAHEAD_DAYS): OpenStatus {
  const today = toLocalDate(now, input.timezone);
  const t = now.getTime();
  for (let i = 0; i <= lookaheadDays; i++) {
    const date = addDays(today, i);
    for (const block of blocksForDate(date, input.rules, input.exceptions)) {
      const start = zonedToUtc(date, block.start, input.timezone);
      const end = zonedToUtc(date, block.end, input.timezone);
      if (t >= start.getTime() && t < end.getTime()) return { state: "open", closesAt: end };
      if (start.getTime() > t) return { state: "closed", opensAt: start };
    }
  }
  return { state: "closed", opensAt: null };
}
