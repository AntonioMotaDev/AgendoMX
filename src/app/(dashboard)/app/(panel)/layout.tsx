import { redirect } from "next/navigation";
import { PanelNav } from "@/components/dashboard/panel-nav";
import { PanelTopBar } from "@/components/dashboard/panel-topbar";
import { InstallPrompt } from "@/components/pwa/install-prompt";
import { ServiceWorkerRegister } from "@/components/pwa/service-worker-register";
import { Alert } from "@/components/ui/alert";
import { copy } from "@/lib/copy";
import { appUrl } from "@/lib/env";
import { legalSwitches } from "@/lib/legal";
import { getCurrentBusiness } from "@/lib/session";
import { themeOrDefault } from "@/lib/themes";
import { publicBookingRequirements } from "@/server/services/booking";
import Link from "next/link";

/** Every panel screen needs a finished onboarding; until then the owner is sent to finish it. */
export default async function PanelLayout({ children }: LayoutProps<"/app">) {
  const business = await getCurrentBusiness();
  if (!business || !business.onboardingCompletedAt) redirect("/app/onboarding");
  const theme = themeOrDefault(business.theme);
  // While the legal texts are published, a business needs its address and a contact to take online bookings.
  const { missing, healthUnavailable } = publicBookingRequirements(legalSwitches(), business);
  return (
    // `data-theme-biz` + `data-panel-theme`: only the accent (--pa) follows the business theme (globals.css). Logo and cover live on the public profile.
    <div data-theme-biz={theme} data-panel-theme="" className="flex min-h-dvh flex-1 flex-col sm:flex-row">
      <ServiceWorkerRegister />
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-control focus:bg-surface focus:px-4 focus:font-semibold focus:text-ink focus:shadow-lift"
      >
        {copy.panel.skipToContent}
      </a>
      <PanelNav business={{ name: business.name, slug: business.slug, logoUrl: business.logoUrl }} publicHost={new URL(appUrl()).host} />
      <main id="contenido" tabIndex={-1} className="min-w-0 flex-1 outline-none">
        <InstallPrompt />
        {/* Room at the bottom for the fixed bar on phones. */}
        <div className="mx-auto w-full max-w-[1120px] px-4 pb-[calc(7.5rem+env(safe-area-inset-bottom))] pt-3 sm:px-7 sm:pb-10 sm:pt-5 lg:px-9 lg:pt-8">
          <PanelTopBar business={{ name: business.name, logoUrl: business.logoUrl }} />
          {healthUnavailable ? (
            <Alert tone="info">
              <p className="font-semibold">{copy.panel.legal.healthClosed.title}</p>
              <p className="mt-1">{copy.panel.legal.healthClosed.body}</p>
            </Alert>
          ) : missing.length > 0 ? (
            <Alert tone="info">
              <p className="font-semibold">{copy.panel.legal.missing.title}</p>
              <p className="mt-1">{copy.panel.legal.missing.body(missing)}</p>
              <Link href="/app/perfil/informacion" className="mt-2 inline-flex min-h-11 items-center font-semibold text-brand-ink underline underline-offset-2">
                {copy.panel.legal.missing.cta}
              </Link>
            </Alert>
          ) : null}
          {children}
        </div>
      </main>
    </div>
  );
}
