import { Check } from "lucide-react";
import { THEME_SWATCH, type BusinessTheme } from "@/lib/themes";
import { cn } from "@/lib/utils";

/*
 * Static drawings of the product, built with the real theme tokens (`th-*`) so they never drift from it.
 * They are examples (fictional businesses) and are exposed to assistive tech as a single labelled image.
 * Interactive versions arrive in later stages (themes picker, booking demo).
 */

export interface MockService {
  name: string;
  meta: string;
  from?: boolean;
}

/** A public profile inside a phone. The theme is whatever `theme` says; the rest of the page is untouched. */
export function PhoneProfile({
  theme,
  label,
  name,
  kind,
  initials,
  services,
  className,
}: {
  theme: BusinessTheme;
  label: string;
  name: string;
  kind: string;
  initials: string;
  services: MockService[];
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn("relative w-[17.5rem] shrink-0 rounded-[2.6rem] bg-ink p-[9px] shadow-[0_30px_60px_-24px_rgb(37_39_36/0.55)] sm:w-[19rem]", className)}
    >
      <div data-theme-biz={theme} className="relative overflow-hidden rounded-[2.05rem] bg-th-bg text-th-text">
        <div className="absolute left-1/2 top-2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-ink" />
        <div className="relative h-28 bg-th-cover">
          <div className="absolute inset-x-0 bottom-3 space-y-2">
            <div className="ml-[-1rem] h-3 w-2/3 rounded-full bg-th-soft" />
            <div className="ml-auto mr-[-1.5rem] h-3 w-1/2 rounded-full bg-th-line" />
            <div className="ml-6 h-3 w-1/3 rounded-full bg-th-soft" />
          </div>
        </div>
        <div className="relative -mt-7 px-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-th-bg bg-th-primary text-base font-bold text-th-onp">{initials}</div>
          <p className="mt-2 text-lg font-bold leading-tight">{name}</p>
          <p className="text-xs text-th-muted">{kind}</p>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-th-soft px-2.5 py-1 text-[0.7rem] font-semibold">
            <span className="h-1.5 w-1.5 rounded-full bg-th-primary" /> Abierto · cierra 8:00 p. m.
          </p>
        </div>
        <ul className="mt-4 space-y-2 px-4 pb-5">
          {services.map((s) => (
            <li key={s.name} className="flex items-center justify-between gap-2 rounded-2xl border border-th-line bg-th-surface px-3 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{s.name}</p>
                <p className="text-[0.7rem] text-th-muted">{s.meta}</p>
              </div>
              <span className="shrink-0 rounded-full bg-th-primary px-3 py-1.5 text-[0.7rem] font-bold text-th-onp">Agendar</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Customers asking for appointments in a chat: the "before". */
export function ChatMock({ label, messages }: { label: string; messages: ReadonlyArray<{ text: string; time?: string }> }) {
  return (
    <div role="img" aria-label={label} className="flex flex-col gap-3">
      {messages.map((m, i) => (
        <div
          key={m.text}
          className={cn(
            "max-w-[85%] rounded-2xl rounded-bl-md bg-surface px-4 py-3 text-[0.95rem] leading-snug shadow-card",
            i % 2 === 1 && "ml-6 sm:ml-12",
            i === 3 && "ml-2 sm:ml-4",
          )}
        >
          {m.text}
          {m.time ? <span className="mt-1 block text-right text-[0.7rem] text-ink-muted">{m.time}</span> : null}
        </div>
      ))}
    </div>
  );
}

const DAYS = [
  { d: "Lun", n: "9" },
  { d: "Mar", n: "10" },
  { d: "Mié", n: "11" },
  { d: "Jue", n: "12" },
  { d: "Vie", n: "13" },
];
const SLOTS = [
  { t: "10:00", state: "free" },
  { t: "10:30", state: "free" },
  { t: "11:00", state: "taken" },
  { t: "11:30", state: "free" },
  { t: "12:00", state: "chosen" },
  { t: "12:30", state: "free" },
  { t: "1:00", state: "taken" },
  { t: "1:30", state: "free" },
] as const;

/** The booking step: pick a day and an hour, with one hour already taken. */
export function SlotsMock({ label, theme = "bloom" }: { label: string; theme?: BusinessTheme }) {
  return (
    <div role="img" aria-label={label} data-theme-biz={theme} className="w-full max-w-md rounded-[1.6rem] bg-th-surface p-5 text-th-text shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]">
      <p className="text-xs font-semibold uppercase tracking-wider text-th-muted">Corte y peinado · 60 min</p>
      <p className="mt-1 text-xl font-bold">Elige día y hora</p>
      <div className="mt-4 grid grid-cols-5 gap-2">
        {DAYS.map((x, i) => (
          <div key={x.d} className={cn("rounded-xl border px-1 py-2 text-center", i === 3 ? "border-th-primary bg-th-primary text-th-onp" : "border-th-line bg-th-bg")}>
            <p className="text-[0.7rem] font-medium opacity-80">{x.d}</p>
            <p className="text-base font-bold">{x.n}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {SLOTS.map((s) => (
          <div
            key={s.t}
            className={cn(
              "rounded-xl border py-2.5 text-center text-sm font-semibold",
              s.state === "free" && "border-th-line bg-th-bg",
              s.state === "taken" && "border-transparent bg-th-soft text-th-muted line-through",
              s.state === "chosen" && "border-th-primary bg-th-primary text-th-onp",
            )}
          >
            {s.t}
          </div>
        ))}
      </div>
      <p className="mt-4 flex items-center gap-2 rounded-xl bg-th-soft px-3 py-2 text-xs font-medium">
        <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> Jueves 12 · 12:00 p. m. — continúa con tu nombre y celular
      </p>
    </div>
  );
}

/** The owner's "Hoy": a timeline with free gaps. */
export function TimelineMock({ label }: { label: string }) {
  type Row = { kind: "gap"; text: string } | { kind: "appt"; time: string; title: string; who: string; status: string; next?: boolean };
  const rows: Row[] = [
    { kind: "appt", time: "10:00", title: "Corte de cabello", who: "Luis", status: "Confirmada" },
    { kind: "gap", text: "Libre · 30 min" },
    { kind: "appt", time: "11:00", title: "Corte + barba", who: "Mario", status: "Confirmada" },
    { kind: "gap", text: "Libre · 1 h" },
    { kind: "appt", time: "1:00", title: "Barba", who: "Emilio", status: "Siguiente", next: true },
  ];
  return (
    <div role="img" aria-label={label} className="w-full max-w-md rounded-[1.6rem] border border-line bg-surface p-5 shadow-card">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Hoy</p>
          <p className="text-xl font-bold">3 citas</p>
        </div>
        <p className="rounded-full bg-paper px-3 py-1 text-xs font-semibold text-ink-muted">Jueves 12</p>
      </div>
      <ul className="mt-4 space-y-2.5">
        {rows.map((r, i) =>
          r.kind === "gap" ? (
            <li key={i} className="rounded-xl border border-dashed border-stone px-3 py-2 text-center text-xs font-medium text-ink-muted">{r.text}</li>
          ) : (
            <li key={i} className={cn("flex items-center gap-3 rounded-2xl border px-3 py-3", r.next ? "border-brand-ink/40 bg-[#faece6]" : "border-line bg-paper/60")}>
              <p className="w-11 shrink-0 text-sm font-bold tabular-nums">{r.time}</p>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{r.title}</p>
                <p className="text-xs text-ink-muted">{r.who}</p>
              </div>
              <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[0.7rem] font-bold", r.next ? "bg-brand-ink text-white" : "bg-line text-ink")}>{r.status}</span>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}

/** The six theme swatches: a labelled list, not buttons (nothing to press yet). */
export function ThemeSwatches({ names }: { names: readonly string[] }) {
  const ids = ["studio", "noir", "bloom", "earth", "coast", "signal"] as const;
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-3">
      {ids.map((id, i) => (
        <li key={id} className="flex items-center gap-2 text-sm font-semibold">
          <span aria-hidden="true" className="relative inline-block h-7 w-7 overflow-hidden rounded-full border border-ink/20" style={{ background: THEME_SWATCH[id].bg }}>
            <span className="absolute inset-y-0 right-0 w-1/2" style={{ background: THEME_SWATCH[id].primary }} />
          </span>
          {names[i]}
        </li>
      ))}
    </ul>
  );
}
