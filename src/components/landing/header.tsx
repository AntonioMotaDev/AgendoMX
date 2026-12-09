import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { landingCopy as c } from "@/lib/copy/landing";
import { SessionSwitch } from "./session-switch";
import { Container, LandingButton } from "./ui";

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-3">
        <Link href="/" aria-label="AgendoMX" className="shrink-0">
          <Logo className="text-xl" />
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-7 text-[0.95rem] font-medium md:flex">
          <a href={`#${c.steps.id}`} className="py-3 hover:text-brand-ink">{c.nav.how}</a>
          <a href={`#${c.pilot.id}`} className="py-3 hover:text-brand-ink">{c.nav.pilot}</a>
        </nav>
        <div className="flex items-center gap-2">
          <SessionSwitch
            guest={
              <>
                <Link href="/login" className="hidden min-h-12 items-center px-3 text-[0.95rem] font-medium hover:text-brand-ink sm:inline-flex">{c.nav.login}</Link>
                <LandingButton href="/registro" className="min-h-11 min-w-[9.5rem] px-4 text-[0.95rem]">{c.nav.start}</LandingButton>
              </>
            }
            member={<LandingButton href="/app" className="min-h-11 min-w-[9.5rem] px-4 text-[0.95rem]">{c.nav.panel}</LandingButton>}
          />
        </div>
      </Container>
    </header>
  );
}
