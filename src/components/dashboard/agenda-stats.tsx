import { CalendarCheck, Hourglass, Timer, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "attention" | "accent";

// Color is spent sparingly: only "next" (accent) and requests waiting for an answer (attention) get any.
const CHIP: Record<Tone, string> = {
  neutral: "bg-ink/5 text-ink-muted",
  attention: "bg-brand/15 text-brand-ink",
  accent: "bg-pa text-pa-on",
};

export interface StatData {
  label: string;
  value: string;
  unit: string;
  tone: Tone;
}

const ICONS: LucideIcon[] = [CalendarCheck, Hourglass, Timer];

function StatCard({ stat, Icon }: { stat: StatData; Icon: LucideIcon }) {
  return (
    <div className="min-w-0 rounded-card border border-line/80 bg-surface p-3 shadow-card lg:p-4">
      <span aria-hidden="true" className={cn("mb-2.5 flex h-7 w-7 items-center justify-center rounded-lg lg:mb-3 lg:h-8 lg:w-8", CHIP[stat.tone])}>
        <Icon className="h-4 w-4" />
      </span>
      <span className="block truncate text-xs font-semibold text-ink-muted">{stat.label}</span>
      <b className={cn("mt-0.5 block text-[28px] font-extrabold leading-none tracking-[-0.04em] tabular-nums lg:text-[34px]", stat.tone === "accent" ? "text-pa" : "text-ink")}>{stat.value}</b>
      <span className="mt-1.5 block text-xs leading-snug text-ink-muted">{stat.unit}</span>
    </div>
  );
}

/** Today's three numbers as independent cards: citas, requests waiting and the next appointment. */
export function AgendaStats({ stats, label }: { stats: [StatData, StatData, StatData]; label: string }) {
  return (
    <div className="grid grid-cols-3 gap-2.5 lg:gap-4" role="group" aria-label={label}>
      {stats.map((stat, i) => (
        <StatCard key={stat.label} stat={stat} Icon={ICONS[i]!} />
      ))}
    </div>
  );
}
