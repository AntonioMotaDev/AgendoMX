import { Share2 } from "lucide-react";
import { renderSVG } from "uqr";
import { AgendaStats } from "@/components/dashboard/agenda-stats";
import { AgendaTabs } from "@/components/dashboard/agenda-tabs";
import { AgendaTimeline, type TimelineRow } from "@/components/dashboard/agenda-timeline";
import { NewAppointmentLink } from "@/components/dashboard/new-appointment-link";
import { PendingRequests } from "@/components/dashboard/pending-requests";
import { ShareMini } from "@/components/dashboard/share-mini";
import { TomorrowReminders } from "@/components/dashboard/tomorrow-reminders";
import { EmptyState } from "@/components/ui/empty-state";
import { getDb } from "@/db";
import { copy } from "@/lib/copy";
import { dayPeriod, formatInstantDate } from "@/lib/dates";
import { appUrl } from "@/lib/env";
import { getCurrentBusiness } from "@/lib/session";
import { addDays, localDayBounds, toLocalDate } from "@/lib/time";
import { listAgenda, listPendingRequests } from "@/server/queries/appointments";
import { buildAgendaCard, gapMinutes, nextUpcoming, untilLabel } from "@/server/services/agenda-view";

const t = copy.panel.agenda;

/** The owner's agenda for today or tomorrow. Today also leads with requests waiting for an answer. */
export async function AgendaScreen({ day }: { day: "today" | "tomorrow" }) {
  const business = (await getCurrentBusiness())!; // the panel layout guarantees it
  const db = await getDb();
  const now = new Date();
  const today = toLocalDate(now, business.timezone);
  const date = day === "today" ? today : addDays(today, 1);
  const { start, end } = localDayBounds(date, business.timezone);
  const tomorrow = localDayBounds(addDays(today, 1), business.timezone);

  const [items, pending, tomorrowItems] = await Promise.all([
    listAgenda(db, business.id, start, end),
    day === "today" ? listPendingRequests(db, business.id, now) : Promise.resolve([]),
    day === "today" ? listAgenda(db, business.id, tomorrow.start, tomorrow.end) : Promise.resolve([]),
  ]);

  const ctx = { business: { name: business.name, category: business.category, timezone: business.timezone }, now };
  const pendingCards = pending.map((p) => buildAgendaCard(p, "pending", ctx));
  // On today's tab pending requests live in their own section, so they are not listed twice.
  const dayItems = items.filter((i) => day === "tomorrow" || i.status !== "pending");
  const next = day === "today" ? nextUpcoming(dayItems, now) : null;
  const rows: TimelineRow[] = dayItems.map((item, i) => ({
    card: buildAgendaCard(item, day, ctx),
    gapBefore: i > 0 ? gapMinutes(dayItems[i - 1]!, item) : null,
    isNext: next?.id === item.id,
    until: next?.id === item.id ? untilLabel(item.startsAt, now) : null,
  }));
  const reminderCards = tomorrowItems.filter((i) => i.status === "confirmed").map((i) => buildAgendaCard(i, "tomorrow", ctx));

  const publicUrl = `${appUrl()}/${business.slug}`;
  const publicHost = new URL(appUrl()).host;
  // Dark modules on white with a quiet zone: scans reliably on screens and paper.
  const qrSvg = renderSVG(publicUrl, { ecc: "M", border: 2, whiteColor: "#ffffff", blackColor: "#252724" });

  const completed = dayItems.filter((i) => i.status === "completed").length;
  const dateLabel = formatInstantDate(start, business.timezone);

  return (
    <section className="panel-enter flex flex-col gap-5">
      <header className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          {day === "today" ? <p className="text-sm font-semibold text-pa">{t.greeting[dayPeriod(now, business.timezone)]}</p> : null}
          <h1 className="text-[34px] font-extrabold leading-[1.05] tracking-[-0.035em] lg:text-[42px]">{day === "today" ? t.todayTitle : t.tomorrowTitle}</h1>
          <p className="mt-1 truncate text-sm text-ink-muted">{dateLabel}</p>
        </div>
        <NewAppointmentLink />
      </header>

      {day === "today" ? (
        <AgendaStats
          label={t.stats.today}
          stats={[
            { label: t.stats.today, value: String(dayItems.length), unit: t.stats.completed(completed), tone: "neutral" },
            { label: t.stats.requests, value: String(pending.length), unit: t.stats.requestsUnit(pending.length), tone: pending.length > 0 ? "attention" : "neutral" },
            { label: t.stats.next, value: next ? rows.find((r) => r.isNext)!.card.startClock : "—", unit: next ? untilLabel(next.startsAt, now) : t.stats.nothingNext, tone: "accent" },
          ]}
        />
      ) : null}

      <AgendaTabs current={day} />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_350px] lg:grid-rows-[auto_auto_auto_1fr] lg:gap-x-7 lg:gap-y-0">
        {pendingCards.length > 0 ? (
          <div className="sm:col-span-2 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:mb-5">
            <PendingRequests cards={pendingCards} />
          </div>
        ) : null}

        <div className="min-w-0 sm:col-span-2 lg:col-span-1 lg:col-start-1 lg:row-span-4 lg:row-start-1">
          {rows.length === 0 ? (
            <EmptyState kind="emptyDay" title={day === "today" ? t.emptyToday : t.emptyTomorrow} hint={day === "today" ? t.emptyTodayHint : t.emptyTomorrowHint}>
              <div className="flex flex-col items-center gap-1">
                <NewAppointmentLink label={t.emptyCreate} />
                <a href="#compartir" className="inline-flex min-h-11 items-center gap-1.5 rounded-control px-3 text-sm font-semibold text-brand-ink transition-colors duration-150 hover:bg-brand/10 active:bg-brand/15">
                  <Share2 aria-hidden="true" className="h-4 w-4" />
                  {t.emptyShare}
                </a>
              </div>
            </EmptyState>
          ) : (
            <section aria-label={t.count(rows.length)}>
              <p className="mb-2 text-sm text-ink-muted">{t.count(rows.length)}</p>
              <AgendaTimeline rows={rows} openAll={day === "tomorrow"} />
            </section>
          )}
        </div>

        {day === "today" ? (
          <div className="lg:col-start-2 lg:row-start-2 lg:mb-5">
            <TomorrowReminders cards={reminderCards} dayLabel={formatInstantDate(tomorrow.start, business.timezone)} />
          </div>
        ) : null}

        <div className="lg:col-start-2 lg:row-start-3">
          <ShareMini publicUrl={publicUrl} publicHost={publicHost} slug={business.slug} businessName={business.name} qrSvg={qrSvg} />
        </div>
      </div>
    </section>
  );
}
