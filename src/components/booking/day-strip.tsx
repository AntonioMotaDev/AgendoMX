"use client";

import { useEffect, useRef } from "react";
import { displayLocalDate } from "@/lib/dates";
import { parseLocalDate } from "@/lib/time";
import { cn } from "@/lib/utils";

const weekday = new Intl.DateTimeFormat("es-MX", { weekday: "short", timeZone: "UTC" });
const month = new Intl.DateTimeFormat("es-MX", { month: "short", timeZone: "UTC" });
const clean = (s: string) => s.replace(/\./g, "");

function parts(date: string) {
  const { year, month: m, day } = parseLocalDate(date);
  const instant = new Date(Date.UTC(year, m - 1, day, 12));
  return { weekday: clean(weekday.format(instant)), day, month: clean(month.format(instant)) };
}

interface Props {
  /** Days that have open times, in order ("YYYY-MM-DD"). */
  dates: string[];
  selected: string | null;
  onSelect: (date: string) => void;
  /** Id of the element that names the group ("Día"). */
  labelledBy: string;
  className?: string;
}

/**
 * Phone-sized day picker: only the days with open times, in a row that scrolls sideways,
 * so the times sit right under it without scrolling the page. The month calendar stays
 * available behind "Ver mes". Radios carry the same names as the calendar's days.
 */
export function DayStrip({ dates, selected, onSelect, labelledBy, className }: Props) {
  const list = useRef<HTMLDivElement>(null);

  // Keep the chosen day in view (e.g. after coming back from the month view), without moving the page.
  useEffect(() => {
    const container = list.current;
    const el = selected ? container?.querySelector<HTMLElement>(`[data-date="${selected}"]`) : null;
    if (!container || !el) return;
    const offset = el.getBoundingClientRect().left - container.getBoundingClientRect().left;
    const left = container.scrollLeft + offset - (container.clientWidth - el.clientWidth) / 2;
    container.scrollTo({ left: Math.max(0, left) });
  }, [selected]);

  return (
    <div
      ref={list}
      role="radiogroup"
      aria-labelledby={labelledBy}
      className={cn("-mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", className)}
    >
      {dates.map((date) => {
        const on = date === selected;
        const p = parts(date);
        return (
          <button
            key={date}
            data-date={date}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={displayLocalDate(date, true)}
            onClick={() => onSelect(date)}
            className={cn(
              "flex min-h-[76px] w-[64px] shrink-0 snap-start flex-col items-center justify-center gap-0.5 rounded-2xl border tabular-nums",
              on ? "border-th-primary bg-th-primary text-th-onp" : "border-th-line bg-th-surface text-th-text hover:bg-th-soft",
            )}
          >
            <span className={cn("text-[11px] font-bold uppercase", on ? "text-th-onp" : "text-th-muted")}>{p.weekday}</span>
            <span className="text-xl font-extrabold leading-none">{p.day}</span>
            <span className={cn("text-[11px] font-semibold", on ? "text-th-onp" : "text-th-muted")}>{p.month}</span>
          </button>
        );
      })}
    </div>
  );
}
