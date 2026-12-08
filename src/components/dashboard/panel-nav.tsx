"use client";

import { CalendarDays, Clock, ConciergeBell, Store, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePendingNav } from "@/components/dashboard/use-pending-nav";
import { BusinessAvatar } from "@/components/dashboard/business-avatar";
import { LogoutButton } from "@/components/auth/logout-button";
import { Isotipo } from "@/components/ui/logo";
import { copy } from "@/lib/copy";
import { cn } from "@/lib/utils";

const c = copy.panel.nav;

const ITEMS: Array<{ href: string; label: string; Icon: LucideIcon; exact?: boolean }> = [
  { href: "/app", label: c.today, Icon: CalendarDays, exact: true },
  { href: "/app/servicios", label: c.services, Icon: ConciergeBell },
  { href: "/app/horarios", label: c.schedule, Icon: Clock },
  { href: "/app/perfil", label: c.profile, Icon: Store },
];

interface Props {
  business: { name: string; slug: string; logoUrl: string | null };
  publicHost: string;
}

/**
 * One navigation, three shapes: a bar at the bottom on phones, a rail of icons on
 * tablets held upright, and a sidebar with names from 1024px (iPad on its side, computers).
 */
export function PanelNav({ business, publicHost }: Props) {
  const { effectivePath: pathname, onNavigate } = usePendingNav();
  // "Mañana", "Semana" and "Nueva cita" belong to the agenda, so they keep "Hoy" lit.
  const isActive = (item: (typeof ITEMS)[number]) =>
    item.exact ? pathname === item.href || pathname.startsWith("/app/manana") || pathname.startsWith("/app/semana") || pathname.startsWith("/app/citas") : pathname.startsWith(item.href);

  return (
    <nav
      aria-label={c.label}
      className={cn(
        "fixed inset-x-0 bottom-0 z-20 border-t border-line/70 bg-surface/90 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl",
        "sm:sticky sm:inset-x-auto sm:top-0 sm:flex sm:h-dvh sm:w-[92px] sm:shrink-0 sm:flex-col sm:gap-6 sm:self-start sm:border-r sm:border-t-0 sm:bg-surface sm:px-2.5 sm:py-5 sm:backdrop-blur-none",
        "lg:w-[248px] lg:px-3.5",
      )}
    >
      <Link href="/app" aria-label="AgendoMX" className="hidden items-center justify-center gap-2.5 text-ink sm:flex lg:justify-start lg:px-2.5">
        <Isotipo className="h-8 w-8 text-brand" />
        <span aria-hidden="true" className="hidden text-[22px] font-extrabold tracking-tight lg:inline">
          agendo<span className="text-brand">mx</span>
        </span>
      </Link>

      <ul className="grid grid-cols-4 sm:flex sm:flex-col sm:gap-1.5">
        {ITEMS.map((item) => {
          const active = isActive(item);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate(item.href)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex min-h-[58px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-[transform,background-color,color] duration-200 active:scale-[0.95]",
                  "sm:min-h-16 sm:rounded-2xl sm:text-xs",
                  "lg:min-h-[46px] lg:flex-row lg:justify-start lg:gap-3 lg:px-3.5 lg:text-sm",
                  active ? "text-ink sm:bg-pa-soft" : "text-ink-muted hover:text-ink sm:hover:bg-ink/5",
                )}
              >
                {/* On phones the selected item is a soft pill behind its icon; from `sm` the whole item is lit. */}
                <span
                  className={cn(
                    "flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-200 sm:h-auto sm:w-auto sm:bg-transparent",
                    active ? "bg-pa-soft" : "group-active:bg-ink/5",
                  )}
                >
                  <item.Icon aria-hidden="true" className={cn("h-[22px] w-[22px] transition-colors duration-200 lg:h-5 lg:w-5", active && "text-pa")} strokeWidth={active ? 2.25 : 2} />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto hidden flex-col gap-2 lg:flex">
        <div className="flex items-center gap-2.5 rounded-2xl border border-line bg-paper p-3">
          <BusinessAvatar name={business.name} logoUrl={business.logoUrl} className="h-[38px] w-[38px] text-base" />
          <div className="min-w-0">
            <b className="block truncate text-sm">{business.name}</b>
            <span className="block truncate text-xs text-ink-muted">
              {publicHost}/{business.slug}
            </span>
          </div>
        </div>
        <LogoutButton />
      </div>
    </nav>
  );
}
