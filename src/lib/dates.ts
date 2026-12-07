import { addDays, parseLocalDate, toLocalDate, type LocalDate } from "@/lib/time";

const dayFormatter = new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" });
const longFormatter = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** A calendar date (no time zone attached) shown as "jue 24 de diciembre". Pinned to UTC so it never shifts a day. */
export function displayLocalDate(date: LocalDate, long = false): string {
  const { year, month, day } = parseLocalDate(date);
  const instant = new Date(Date.UTC(year, month - 1, day, 12));
  const text = (long ? longFormatter : dayFormatter).format(instant);
  // Sentence case: only the first letter. CSS `capitalize` would also capitalize "de".
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "miércoles 2 de diciembre" for an instant, in the business's zone. */
export function formatInstantDate(instant: Date, timezone: string): string {
  const text = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", timeZone: timezone }).format(instant);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "10:00 a.m." for an instant, in the business's zone. */
export function formatInstantTime(instant: Date, timezone: string): string {
  return new Intl.DateTimeFormat("es-MX", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: timezone })
    .format(instant)
    .replace(/\s/g, " ");
}

/** "Miércoles 2 de diciembre, 10:00 a.m." */
export function formatInstantDateTime(instant: Date, timezone: string): string {
  return `${formatInstantDate(instant, timezone)}, ${formatInstantTime(instant, timezone)}`;
}

/**
 * A start time relative to now, lowercase so it fits inside a sentence:
 * "hoy 1:30 p.m.", "mañana 10:00 a.m.", "viernes 10:00 a.m." (this week) or "vie 18 dic, 10:00 a.m.".
 */
export function formatRelativeInstant(instant: Date, now: Date, timezone: string): string {
  const day = toLocalDate(instant, timezone);
  const today = toLocalDate(now, timezone);
  const time = formatInstantTime(instant, timezone);
  if (day === today) return `hoy ${time}`;
  if (day === addDays(today, 1)) return `mañana ${time}`;
  if (day > today && day <= addDays(today, 6)) {
    return `${new Intl.DateTimeFormat("es-MX", { weekday: "long", timeZone: timezone }).format(instant)} ${time}`;
  }
  const date = new Intl.DateTimeFormat("es-MX", { weekday: "short", day: "numeric", month: "short", timeZone: timezone })
    .format(instant)
    .replace(/\./g, "")
    .replace(",", "");
  return `${date}, ${time}`;
}

export type DayPeriod = "morning" | "afternoon" | "evening";

/** Part of the day for an instant in the business's zone: morning until 11:59, afternoon until 18:59, evening after. */
export function dayPeriod(instant: Date, timezone: string): DayPeriod {
  const hour = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: timezone }).format(instant));
  return hour < 12 ? "morning" : hour < 19 ? "afternoon" : "evening";
}
