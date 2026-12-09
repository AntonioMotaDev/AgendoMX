import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { landingCopy as c } from "@/lib/copy/landing";
import { legalPublished } from "@/lib/legal";
import { Container } from "./ui";

export function LandingFooter() {
  // The legal pages 404 until legal approves the texts (LEGAL_PUBLISHED), so the links wait for the same switch.
  const legal = legalPublished();
  return (
    <footer className="bg-l-night py-12 text-l-on-night">
      <Container className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Logo className="text-xl !text-l-on-night" />
          <p className="mt-4 max-w-xs text-sm text-l-on-night-muted">{c.footer.by}</p>
        </div>
        <nav aria-label="Pie de página" className="flex flex-wrap gap-x-6 gap-y-1 text-[0.95rem] font-medium">
          <a href={`#${c.steps.id}`} className="py-3 hover:text-brand">{c.nav.how}</a>
          <a href={`#${c.pilot.id}`} className="py-3 hover:text-brand">{c.nav.pilot}</a>
          <Link href="/login" className="py-3 hover:text-brand">{c.nav.login}</Link>
          {legal ? (
            <>
              <Link href="/terminos" className="py-3 hover:text-brand">{c.footer.terms}</Link>
              <Link href="/privacidad" className="py-3 hover:text-brand">{c.footer.privacy}</Link>
            </>
          ) : null}
        </nav>
      </Container>
      <Container className="mt-4 text-sm text-l-on-night-muted">{c.footer.rights}</Container>
    </footer>
  );
}
