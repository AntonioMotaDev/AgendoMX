"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BusinessAvatar } from "@/components/dashboard/business-avatar";
import { Isotipo } from "@/components/ui/logo";
import { copy } from "@/lib/copy";

/**
 * Slim top bar of the owner panel below 1024px: the AgendoMX mark on the left and, once per
 * screen, the business logo (a link to Perfil). From `lg` the sidebar carries both, so the bar
 * disappears. On Perfil itself the business card already shows the logo, so it is left out there.
 * Tablets held upright already have the isotipo in the rail, so the mark only shows on phones.
 */
export function PanelTopBar({ business }: { business: { name: string; logoUrl: string | null } }) {
  const pathname = usePathname();
  const onProfileHome = pathname === "/app/perfil";
  return (
    <header className="mb-4 flex min-h-11 items-center justify-between gap-3 lg:hidden">
      <Link href="/app" aria-label="AgendoMX" className="inline-flex min-h-11 items-center gap-2 text-ink sm:hidden">
        <Isotipo className="h-7 w-7 text-brand" />
        <span aria-hidden="true" className="text-[19px] font-extrabold tracking-tight">
          agendo<span className="text-brand">mx</span>
        </span>
      </Link>
      {onProfileHome ? null : (
        <Link
          href="/app/perfil"
          aria-label={copy.panel.nav.profileOf(business.name)}
          className="ml-auto flex min-h-11 min-w-0 items-center gap-2.5 rounded-full py-1 pl-3 pr-1 text-ink transition-colors duration-150 hover:bg-ink/5 active:bg-ink/10"
        >
          <span className="hidden max-w-[220px] truncate text-sm font-semibold text-ink-muted sm:block">{business.name}</span>
          <BusinessAvatar name={business.name} logoUrl={business.logoUrl} className="h-9 w-9 text-sm" />
        </Link>
      )}
    </header>
  );
}
