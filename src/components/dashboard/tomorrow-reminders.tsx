import { CalendarCheck, MessageCircle } from "lucide-react";
import { copy } from "@/lib/copy";
import type { AgendaCardData } from "@/server/services/agenda-view";

const t = copy.panel.agenda;

/** Tomorrow's confirmed appointments with a one-tap WhatsApp reminder (the MVP's main reminder). Cards come from `buildAgendaCard(..., "tomorrow")`. */
export function TomorrowReminders({ cards, dayLabel }: { cards: AgendaCardData[]; dayLabel: string }) {
  // No appointments: a slim line, not a card the size of the ones that hold work.
  if (cards.length === 0) {
    return (
      <section aria-labelledby="tomorrow-title" className="flex items-center gap-3 rounded-card border border-line/80 bg-surface/60 px-3.5 py-3">
        <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink/5 text-ink-muted">
          <CalendarCheck className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <h2 id="tomorrow-title" className="text-sm font-extrabold text-ink">
            {t.tomorrowTitle2}
            <span className="ml-1.5 font-medium text-ink-muted">· {dayLabel}</span>
          </h2>
          <p className="text-[13px] text-ink-muted">{t.tomorrowEmpty}</p>
        </div>
      </section>
    );
  }
  return (
    <section aria-labelledby="tomorrow-title" className="rounded-card border border-line/80 bg-surface p-3.5 shadow-card">
      <div className="mb-1.5">
        <h2 id="tomorrow-title" className="text-base font-extrabold tracking-tight text-ink">
          {t.tomorrowTitle2} · {t.count(cards.length)}
        </h2>
        <p className="text-[13px] text-ink-muted">{dayLabel}</p>
      </div>
      <ul>
        {cards.map((c, i) => (
          <li key={c.id} className={`flex min-h-[52px] items-center gap-3 ${i > 0 ? "border-t border-line/70" : ""}`}>
            <span className="w-[50px] rounded-lg bg-ink/5 py-1 text-center text-[13px] font-extrabold tabular-nums text-ink">{c.startClock}</span>
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{c.clientName}</span>
            {c.whatsappHref ? (
              <a
                href={c.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.remindTo(c.clientName)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-control border border-line bg-surface px-3 text-[13px] font-semibold text-ink transition-[transform,background-color] duration-150 hover:bg-paper active:scale-[0.97]"
              >
                <MessageCircle aria-hidden="true" className="h-4 w-4" />
                {t.remindShort}
              </a>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
