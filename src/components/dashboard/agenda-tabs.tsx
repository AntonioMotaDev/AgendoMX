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
  return (
    <nav aria-label={t.tabsLabel} className="flex gap-1 rounded-2xl bg-ink/5 p-1 lg:max-w-md">
      {ITEMS.map((i) => (
        <Link
          key={i.key}
          href={i.href}
          onClick={onNavigate(i.href)}
          aria-current={i.key === current ? "page" : undefined}
          className={cn(
            "flex min-h-11 flex-1 items-center justify-center rounded-xl text-[15px] font-bold transition-[transform,background-color,color] duration-100 active:scale-[0.97]",
            i.key === shown ? "bg-surface text-ink shadow-sm" : "text-ink-muted hover:text-ink",
          )}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
