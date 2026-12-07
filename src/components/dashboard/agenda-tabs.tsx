"use client";

import Link from "next/link";
import { usePendingNav } from "@/components/dashboard/use-pending-nav";
import { copy } from "@/lib/copy";
import { cn } from "@/lib/utils";

const t = copy.panel.agenda;

export type AgendaView = "today" | "tomorrow" | "week";

const ITEMS: Array<{ key: AgendaView; href: string; label: string }> = [
  { key: "today", href: "/app", label: t.tabs.today },
  { key: "tomorrow", href: "/app/manana", label: t.tabs.tomorrow },
  { key: "week", href: "/app/semana", label: t.tabs.week },
];

const viewOf = (path: string): AgendaView | null => (path.startsWith("/app/semana") ? "week" : path.startsWith("/app/manana") ? "tomorrow" : path === "/app" ? "today" : null);

/**
 * Hoy / Mañana / Semana. Real links, so each view keeps its own URL and works with the back button.
 * The tapped tab lights up immediately, before the server answers.
 */
export function AgendaTabs({ current }: { current: AgendaView }) {
  const { pending, onNavigate } = usePendingNav();
  const shown = (pending ? viewOf(pending) : null) ?? current;
  const index = ITEMS.findIndex((i) => i.key === shown);
  return (
    <nav aria-label={t.tabsLabel} className="relative grid grid-cols-3 rounded-control bg-ink/[0.06] p-[3px] lg:max-w-md">
      {/* The lit segment slides to the tapped tab instead of jumping. */}
      <span
        aria-hidden="true"
        style={{ transform: `translateX(${index * 100}%)` }}
        className="absolute inset-y-[3px] left-[3px] w-[calc((100%-6px)/3)] rounded-[9px] bg-surface shadow-[0_1px_2px_rgb(37_39_36/0.1),0_2px_6px_-2px_rgb(37_39_36/0.12)] transition-transform duration-200 ease-out motion-reduce:transition-none"
      />
      {ITEMS.map((i) => (
        <Link
          key={i.key}
          href={i.href}
          onClick={onNavigate(i.href)}
          aria-current={i.key === current ? "page" : undefined}
          className={cn(
            "relative flex min-h-11 items-center justify-center rounded-[9px] text-sm font-bold transition-colors duration-200 active:opacity-70",
            i.key === shown ? "text-ink" : "text-ink-muted hover:text-ink",
          )}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
