import { Check, ChevronDown } from "lucide-react";
import { landingCopy as c } from "@/lib/copy/landing";
import { SessionSwitch } from "./session-switch";
import { Container, Eyebrow, LandingButton, SectionTitle } from "./ui";

/** Terracotta band with the "we don't" list, set large and sparse on purpose. */
export function NotDoing() {
  return (
    <section className="bg-brand py-20 text-ink sm:py-32">
      <Container>
        <Eyebrow className="text-xl normal-case tracking-normal">{c.not.eyebrow}</Eyebrow>
        <ul className="mt-8 space-y-3 font-display text-[2.2rem] font-medium leading-[1.05] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
          {c.not.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export function Audience() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <SectionTitle className="max-w-2xl">{c.audience.title}</SectionTitle>
        <ul className="mt-10 flex flex-wrap gap-3">
          {c.audience.items.map((item) => (
            <li key={item} className="rounded-full border border-ink/25 px-5 py-2.5 text-lg font-medium">{item}</li>
          ))}
        </ul>
        <p className="mt-6 text-lg text-ink/80">{c.audience.more}</p>
      </Container>
    </section>
  );
}

export function Pilot() {
  const { priceTerms } = c.pilot;
  return (
    <section id={c.pilot.id} className="scroll-mt-16 bg-l-night py-20 text-l-on-night sm:py-28">
      <Container className="grid gap-12 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-6">
          <Eyebrow className="text-brand">{c.pilot.eyebrow}</Eyebrow>
          <SectionTitle className="mt-4">{c.pilot.title}</SectionTitle>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-l-on-night-muted">{c.pilot.body}</p>
        </div>
        <div className="rounded-[1.6rem] bg-l-night-2 p-6 sm:p-8 lg:col-span-5 lg:col-start-8">
          <ul className="space-y-3">
            {c.pilot.included.map((item) => (
              <li key={item} className="flex items-start gap-3 text-lg">
                <Check className="mt-1 h-5 w-5 shrink-0 text-brand" aria-hidden="true" /> {item}
              </li>
            ))}
          </ul>
          {priceTerms ? (
            <p className="mt-6 border-t border-white/10 pt-6 text-l-on-night-muted">{priceTerms}</p>
          ) : (
            // Visible on purpose until the terms exist; launch is blocked by landing.test.ts (LANDING_LAUNCH=1).
            <p className="mt-6 rounded-xl border border-dashed border-brand p-3 text-sm font-semibold text-brand">{c.pilot.priceTermsPending}</p>
          )}
          <div className="mt-6">
            <SessionSwitch
              guest={<LandingButton href="/registro" variant="accent" className="w-full">{c.pilot.cta}</LandingButton>}
              member={<LandingButton href="/app" variant="accent" className="w-full">{c.nav.panel}</LandingButton>}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}

export function Faq() {
  return (
    <section className="py-20 sm:py-28">
      <Container className="grid gap-10 lg:grid-cols-12">
        <SectionTitle className="lg:col-span-4">{c.faq.title}</SectionTitle>
        <div className="lg:col-span-7 lg:col-start-6">
          {c.faq.items.map((item) => (
            <details key={item.q} className="group border-b border-ink/15 first:border-t">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {item.q}
                <ChevronDown className="h-5 w-5 shrink-0 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
              </summary>
              <p className="pb-5 pr-9 text-lg leading-relaxed text-ink/80">{item.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function Closing() {
  return (
    <section className="bg-l-deep py-24 sm:py-36">
      <Container className="text-center">
        <h2 className="mx-auto max-w-4xl font-display text-[2.6rem] font-medium leading-[1] tracking-[-0.035em] sm:text-7xl">{c.closing.title}</h2>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-ink/80">{c.closing.body}</p>
        <div className="mt-9 flex justify-center">
          <SessionSwitch
            guest={<LandingButton href="/registro" className="sm:min-w-[16rem]">{c.closing.cta}</LandingButton>}
            member={<LandingButton href="/app" className="sm:min-w-[16rem]">{c.nav.panel}</LandingButton>}
          />
        </div>
        <p className="mt-4 text-sm font-medium text-ink/70">{c.closing.note}</p>
      </Container>
    </section>
  );
}
